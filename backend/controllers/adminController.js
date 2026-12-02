const Business = require('../models/Business');
const User = require('../models/User');
const Category = require('../models/Category');
const City = require('../models/City');
const Lead = require('../models/Lead');
const VisitLog = require('../models/VisitLog');
const AuditLog = require('../models/AuditLog');
const { ensureCloudinaryUrl } = require('../config/cloudinary');
const { syncBusinessAndOwnerState, syncAllBusinessSubscriptions } = require('../utils/subscriptionSync');
const { recordAuditLog } = require('../utils/auditLogger');

const normalizeStringList = (raw) => {
  const arr = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',')
      : [];
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
};

const normalizeSubcategories = normalizeStringList;

const normalizeWorkingHours = (raw) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const day = String(entry?.day || '').trim();
      if (!day) return null;
      const isClosed = !!entry?.isClosed;
      return {
        day,
        openTime: isClosed ? '' : String(entry?.openTime || '09:00 AM').trim(),
        closeTime: isClosed ? '' : String(entry?.closeTime || '08:00 PM').trim(),
        isClosed,
      };
    })
    .filter(Boolean);
};

// @desc    Admin Dashboard Metrics & Alerts
// @route   GET /api/admin/dashboard
// @access  Private (Role: 'admin')
exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const fifteenDaysFromNow = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

    // Update statuses for all businesses & deactivate credentials for expired listings
    await syncAllBusinessSubscriptions(Business, User);

    // Counts
    const totalBusinesses = await Business.countDocuments();
    const activeBusinesses = await Business.countDocuments({ 'subscription.status': 'active' });
    const expiringSoonCount = await Business.countDocuments({
      'subscription.expiryDate': { $gt: now, $lte: fifteenDaysFromNow },
    });
    const expiredCount = await Business.countDocuments({
      'subscription.expiryDate': { $lte: now },
    });

    // Total Revenue calculation
    const revenueAgg = await Business.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$subscription.amount' } } },
    ]);
    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

    // Platform Traffic / Total Views
    const viewsAgg = await Business.aggregate([
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$metrics.totalViews' },
          totalCalls: { $sum: '$metrics.callClicks' },
          totalWhatsapp: { $sum: '$metrics.whatsappClicks' },
          totalWebsite: { $sum: '$metrics.websiteClicks' },
        },
      },
    ]);
    const platformTraffic = viewsAgg.length > 0 ? viewsAgg[0] : { totalViews: 0, totalCalls: 0, totalWhatsapp: 0, totalWebsite: 0 };

    // Total Leads
    const totalLeads = await Lead.countDocuments();

    // Recently Added Businesses (latest 8)
    const recentlyAdded = await Business.find()
      .populate('category', 'name icon emoji')
      .populate('owner', 'name email phone role isActive')
      .sort({ createdAt: -1 })
      .limit(8);

    // Businesses Near Expiry (< 15 days)
    const expiringSoonList = await Business.find({
      'subscription.expiryDate': { $gt: now, $lte: fifteenDaysFromNow },
    })
      .populate('category', 'name icon')
      .populate('owner', 'name email phone role isActive')
      .sort({ 'subscription.expiryDate': 1 })
      .limit(10);

    // Out of Subscription (Expired) Businesses
    const outOfSubscriptionList = await Business.find({
      'subscription.expiryDate': { $lte: now },
    })
      .populate('category', 'name icon')
      .populate('owner', 'name email phone role isActive')
      .sort({ 'subscription.expiryDate': -1 })
      .limit(10);

    // Subscription Duration breakdown
    const planBreakdown = await Business.aggregate([
      { $group: { _id: '$subscription.planDuration', count: { $sum: 1 }, totalAmount: { $sum: '$subscription.amount' } } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalBusinesses,
        activeBusinesses,
        expiringSoonCount,
        expiredCount,
        totalRevenue,
        totalLeads,
        platformTraffic,
      },
      recentlyAdded,
      expiringSoonList,
      outOfSubscriptionList,
      planBreakdown,
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error loading admin dashboard' });
  }
};

// @desc    Get All Businesses for Admin (with search, status filter, pagination)
// @route   GET /api/admin/businesses
// @access  Private (Role: 'admin')
exports.getAdminBusinesses = async (req, res) => {
  try {
    await syncAllBusinessSubscriptions(Business, User);

    const { status, subscriptionStatus, search, city, category, subcategory, page = 1, limit = 50 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }
    if (subscriptionStatus && subscriptionStatus !== 'all') {
      query['subscription.status'] = subscriptionStatus;
    }
    if (city && city !== 'all') {
      query['location.city'] = new RegExp(`^${city}$`, 'i');
    }
    if (category && category !== 'all') {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        query.categorySlug = category;
      }
    }
    if (subcategory && subcategory !== 'all') {
      const escapedSub = subcategory.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.subcategory = new RegExp(`^${escapedSub}$`, 'i');
    }
    if (search) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      query.$or = [
        { name: regex },
        { 'contact.phone': regex },
        { 'contact.email': regex },
        { subcategory: regex },
        { categoryName: regex },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 50;
    const skip = (pageNum - 1) * limitNum;

    const total = await Business.countDocuments(query);
    const businesses = await Business.find(query)
      .populate('category', 'name slug icon emoji')
      .populate('owner', 'name email phone role isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: businesses,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching businesses for admin' });
  }
};

// @desc    Update Business Status or Subscription Details (Admin)
// @route   PUT /api/admin/businesses/:id
// @access  Private (Role: 'admin')
exports.updateBusinessAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      isFeatured,
      isVerified,
      priorityScore,
      subscription,
      coverImage,
      logo,
      gallery,
      name,
      tagline,
      description,
      category,
      subcategory,
      contact,
      location,
      services,
      amenities,
      tags,
      workingHours,
      seo,
    } = req.body;

    const business = await Business.findById(id);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    if (status) business.status = status;
    if (isFeatured !== undefined) business.isFeatured = isFeatured;
    if (isVerified !== undefined) business.isVerified = isVerified;
    if (priorityScore !== undefined) business.priorityScore = priorityScore;
    if (name !== undefined && String(name).trim()) business.name = String(name).trim();
    if (tagline !== undefined) business.tagline = String(tagline).trim();
    if (description !== undefined) business.description = String(description).trim();
    if (subcategory !== undefined) business.subcategory = String(subcategory).trim();

    if (category) {
      let catDoc = null;
      if (String(category).match(/^[0-9a-fA-F]{24}$/)) {
        catDoc = await Category.findById(category);
      } else {
        catDoc = await Category.findOne({ slug: category });
      }
      if (catDoc) {
        business.category = catDoc._id;
        business.categoryName = catDoc.name;
        business.categorySlug = catDoc.slug;
      }
    }

    if (contact && typeof contact === 'object') {
      const existingContact = business.contact ? business.contact.toObject() : {};
      business.contact = {
        ...existingContact,
        ...(contact.phone !== undefined ? { phone: String(contact.phone).trim() } : {}),
        ...(contact.alternatePhone !== undefined ? { alternatePhone: String(contact.alternatePhone).trim() } : {}),
        ...(contact.whatsapp !== undefined ? { whatsapp: String(contact.whatsapp).trim() } : {}),
        ...(contact.email !== undefined ? { email: String(contact.email).trim() } : {}),
        ...(contact.website !== undefined ? { website: String(contact.website).trim() } : {}),
      };
    }

    if (location && typeof location === 'object') {
      const existingLoc = business.location ? business.location.toObject() : {};
      business.location = {
        ...existingLoc,
        ...(location.address !== undefined ? { address: String(location.address).trim() } : {}),
        ...(location.area !== undefined ? { area: String(location.area).trim() } : {}),
        ...(location.city !== undefined ? { city: String(location.city).trim() } : {}),
        ...(location.state !== undefined ? { state: String(location.state).trim() } : {}),
        ...(location.pincode !== undefined ? { pincode: String(location.pincode).trim() } : {}),
        ...(location.googleMapUrl !== undefined ? { googleMapUrl: String(location.googleMapUrl).trim() } : {}),
      };
    }

    if (services !== undefined) business.services = normalizeStringList(services);
    if (amenities !== undefined) business.amenities = normalizeStringList(amenities);
    if (tags !== undefined) business.tags = normalizeStringList(tags);
    if (workingHours !== undefined) business.workingHours = normalizeWorkingHours(workingHours);
    if (seo && typeof seo === 'object') {
      const existingSeo = business.seo ? business.seo.toObject() : {};
      business.seo = { ...existingSeo, ...seo };
    }

    if (coverImage !== undefined) {
      if (!business.media) business.media = {};
      business.media.coverImage = await ensureCloudinaryUrl(coverImage, 'vishwaas/businesses/covers');
    }
    if (logo !== undefined) {
      if (!business.media) business.media = {};
      business.media.logo = await ensureCloudinaryUrl(logo, 'vishwaas/businesses/logos');
    }
    if (gallery !== undefined) {
      if (!business.media) business.media = {};
      const galleryArr = Array.isArray(gallery) ? gallery : [gallery];
      business.media.gallery = await Promise.all(
        galleryArr.filter(Boolean).map((item) => ensureCloudinaryUrl(item, 'vishwaas/businesses/gallery'))
      );
    }

    if (subscription) {
      if (subscription.planDuration) business.subscription.planDuration = subscription.planDuration;
      if (subscription.amount !== undefined) business.subscription.amount = subscription.amount;
      if (subscription.expiryDate) {
        business.subscription.expiryDate = new Date(subscription.expiryDate);
        if (!status && business.subscription.expiryDate > new Date() && business.status !== 'approved') {
          business.status = 'approved';
        }
      }
      if (subscription.status) business.subscription.status = subscription.status;
    }

    await syncBusinessAndOwnerState(business, User);
    await business.populate('category', 'name slug icon emoji');
    await business.populate('owner', 'name email phone role isActive');

    let actionTag = 'UPDATE BUSINESS';
    let summaryText = `Updated details for business "${business.name}"`;
    if (subscription) {
      actionTag = subscription.status === 'expired' ? 'EXPIRE SUBSCRIPTION' : 'RENEW SUBSCRIPTION';
      const expLabel = business.subscription?.expiryDate
        ? new Date(business.subscription.expiryDate).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }).replace(/\//g, '-')
        : '';
      summaryText =
        subscription.status === 'expired'
          ? `Marked "${business.name}" subscription as expired and deactivated merchant credentials`
          : `Renewed "${business.name}" (${business.subscription.planDuration}, ₹${business.subscription.amount}, valid till ${expLabel})`;
    } else if (coverImage !== undefined || logo !== undefined || gallery !== undefined) {
      summaryText = `Updated media photos (banner/logo/gallery) for "${business.name}"`;
    } else if (isVerified !== undefined && name === undefined && tagline === undefined) {
      summaryText = `${business.isVerified ? 'Verified' : 'Unverified'} business listing "${business.name}"`;
    } else if (isFeatured !== undefined && name === undefined && tagline === undefined) {
      summaryText = `${business.isFeatured ? 'Marked as Top Partner' : 'Removed Top Partner badge'} for "${business.name}"`;
    } else if (status) {
      summaryText = `Changed listing status to "${business.status}" for "${business.name}"`;
    }

    await recordAuditLog({
      req,
      user: req.user,
      action: actionTag,
      summary: summaryText,
      targetType: 'Business',
      targetName: business.name,
    });

    res.status(200).json({
      success: true,
      message: 'Business updated successfully by admin',
      business,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error updating business' });
  }
};

// @desc    Delete Business (Admin)
// @route   DELETE /api/admin/businesses/:id
// @access  Private (Role: 'admin')
exports.deleteBusinessAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const business = await Business.findById(id);

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    await Business.findByIdAndDelete(id);
    await Lead.deleteMany({ business: id });
    await VisitLog.deleteMany({ business: id });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE BUSINESS',
      summary: `Deleted business listing "${business.name}" (${business.location?.city || 'Karnataka'})`,
      targetType: 'Business',
      targetName: business.name,
    });

    res.status(200).json({
      success: true,
      message: 'Business and related records deleted successfully',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error deleting business' });
  }
};

// @desc    Get All Users (Admin)
// @route   GET /api/admin/users
// @access  Private (Role: 'admin')
exports.getUsersAdmin = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching users' });
  }
};

// @desc    Categories Management (Admin CRUD)
// @route   POST /api/admin/categories
// @access  Private (Role: 'admin')
exports.createCategory = async (req, res) => {
  try {
    const { name, emoji, icon, description } = req.body;
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const category = await Category.create({
      name,
      slug,
      emoji: emoji || '✨',
      icon: icon || 'Layers',
      description: description || '',
    });

    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error creating category' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await Category.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error deleting category' });
  }
};

// @desc    Create Business Directly (Admin Only) with Credentials and Details
// @route   POST /api/admin/businesses
// @access  Private (Role: 'admin')
exports.createBusinessAdmin = async (req, res) => {
  try {
    const {
      name,
      category,
      categoryName,
      subcategory,
      phone,
      alternatePhone,
      whatsapp,
      email,
      website,
      city = 'Shivamogga',
      area = 'Central',
      pincode = '577201',
      state = 'Karnataka',
      googleMapUrl = '',
      address,
      tagline,
      description,
      services,
      amenities,
      tags,
      workingHours,
      planDuration = '1 year',
      amount,
      isFeatured = true,
      isVerified = true,
      // Images for the business
      coverImage,
      logo,
      gallery,
      // Credentials for the business owner / assigned account
      ownerName,
      ownerEmail,
      ownerPassword,
      ownerPhone,
      ownerRole = 'business',
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Business name is required' });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Business contact phone is required' });
    }
    if (!ownerEmail || !ownerEmail.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Owner login email credential is required to create a business',
      });
    }
    if (!ownerPassword || ownerPassword.trim().length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Owner login password credential is required (minimum 6 characters)',
      });
    }

    const cleanEmail = ownerEmail.toLowerCase().trim();
    const resolvedOwnerRole = ownerRole === 'admin' ? 'admin' : 'business';

    // Check if user already exists
    let ownerUser = await User.findOne({ email: cleanEmail });
    if (ownerUser) {
      // Check if this user already owns a business
      const existingBiz = await Business.findOne({ owner: ownerUser._id });
      if (existingBiz) {
        return res.status(400).json({
          success: false,
          message: `The login email "${cleanEmail}" is already assigned to "${existingBiz.name}". Please provide a unique owner login email.`,
        });
      }
      // Assign requested role ('admin' or 'business') and update password
      ownerUser.role = resolvedOwnerRole;
      ownerUser.password = ownerPassword.trim();
      if (ownerName && ownerName.trim()) ownerUser.name = ownerName.trim();
      if (ownerPhone || phone) ownerUser.phone = ownerPhone || phone;
      await ownerUser.save();
    } else {
      // Create new user with assigned role ('admin' or 'business')
      ownerUser = await User.create({
        name: (ownerName && ownerName.trim()) || name.trim(),
        email: cleanEmail,
        password: ownerPassword.trim(),
        phone: ownerPhone || phone || '',
        role: resolvedOwnerRole,
      });
    }

    // Generate unique slug
    const cleanCity = city.toLowerCase().replace(/[^\w]/g, '');
    const cleanName = name.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-');
    const slugBase = `${cleanName}-${cleanCity}`;
    let slug = slugBase;
    let count = 1;
    while (await Business.findOne({ slug })) {
      slug = `${slugBase}-${count++}`;
    }

    // Resolve Category
    let catDoc = null;
    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        catDoc = await Category.findById(category);
      } else {
        catDoc = await Category.findOne({ slug: category });
      }
    }
    if (!catDoc) {
      catDoc = await Category.findOne();
    }

    // Subscription Duration Dates
    const now = new Date();
    const expiryDate = new Date(now);
    let planAmount = amount !== undefined ? Number(amount) : 8999;
    if (planDuration === '1 month') {
      expiryDate.setMonth(now.getMonth() + 1);
      if (amount === undefined) planAmount = 999;
    } else if (planDuration === '6 months') {
      expiryDate.setMonth(now.getMonth() + 6);
      if (amount === undefined) planAmount = 4999;
    } else {
      expiryDate.setFullYear(now.getFullYear() + 1);
      if (amount === undefined) planAmount = 8999;
    }

    const resolvedCoverImage =
      coverImage && coverImage.trim()
        ? await ensureCloudinaryUrl(coverImage.trim(), 'vishwaas/businesses/covers')
        : 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80';
    const resolvedLogo =
      logo && logo.trim()
        ? await ensureCloudinaryUrl(logo.trim(), 'vishwaas/businesses/logos')
        : 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80';
    const rawGallery = Array.isArray(gallery) ? gallery : gallery ? [gallery] : [];
    const resolvedGallery = await Promise.all(
      rawGallery.filter(Boolean).map((item) => ensureCloudinaryUrl(item, 'vishwaas/businesses/gallery'))
    );

    const normalizedServices = normalizeStringList(services);
    const normalizedAmenities = normalizeStringList(amenities);
    const normalizedTags = normalizeStringList(tags);
    const normalizedWorkingHours = normalizeWorkingHours(workingHours);

    const business = await Business.create({
      owner: ownerUser._id,
      name: name.trim(),
      slug,
      tagline: tagline || '',
      description: description || '',
      category: catDoc ? catDoc._id : null,
      categoryName: catDoc ? catDoc.name : categoryName || 'Local Business',
      categorySlug: catDoc ? catDoc.slug : 'local-business',
      subcategory: subcategory ? String(subcategory).trim() : '',
      contact: {
        phone: phone.trim(),
        alternatePhone: alternatePhone ? String(alternatePhone).trim() : '',
        whatsapp: whatsapp || phone.trim(),
        email: email || cleanEmail,
        website: website ? String(website).trim() : '',
      },
      location: {
        address: address || `${area}, ${city}`,
        area,
        city,
        state: state || 'Karnataka',
        pincode: pincode || '577201',
        googleMapUrl: googleMapUrl ? String(googleMapUrl).trim() : '',
      },
      services: normalizedServices,
      amenities: normalizedAmenities,
      tags: normalizedTags,
      workingHours:
        normalizedWorkingHours.length > 0
          ? normalizedWorkingHours
          : [
              { day: 'Mon - Sat', openTime: '09:00 AM', closeTime: '08:00 PM', isClosed: false },
              { day: 'Sunday', openTime: '', closeTime: '', isClosed: true },
            ],
      subscription: {
        planDuration,
        amount: planAmount,
        registeredDate: now,
        startDate: now,
        expiryDate,
        status: 'active',
        paymentStatus: 'paid',
      },
      isFeatured: !!isFeatured,
      isVerified: !!isVerified,
      priorityScore: isFeatured ? 100 : 70,
      media: {
        coverImage: resolvedCoverImage,
        logo: resolvedLogo,
        gallery: resolvedGallery,
      },
    });

    const populatedBusiness = await Business.findById(business._id)
      .populate('category', 'name slug icon emoji')
      .populate('owner', 'name email phone role');

    await recordAuditLog({
      req,
      user: req.user,
      action: 'CREATE BUSINESS',
      summary: `Created business "${business.name}" in ${city} (${planDuration} plan, login: ${cleanEmail})`,
      targetType: 'Business',
      targetName: business.name,
    });

    res.status(201).json({
      success: true,
      message: `Business "${business.name}" created successfully with ${ownerUser.role === 'admin' ? 'Admin' : 'Merchant'} credentials.`,
      data: populatedBusiness,
      ownerCredentials: {
        name: ownerUser.name,
        email: ownerUser.email,
        temporaryPassword: ownerPassword.trim(),
        role: ownerUser.role,
      },
    });
  } catch (err) {
    console.error('Admin create business error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error creating business' });
  }
};

// @desc    Update / Reset Business Owner Credentials (Admin Only)
// @route   PUT /api/admin/businesses/:id/credentials
// @access  Private (Role: 'admin')
exports.updateBusinessCredentialsAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { ownerName, ownerEmail, newPassword, ownerPhone, ownerRole } = req.body;
    const resolvedOwnerRole = ownerRole === 'admin' ? 'admin' : 'business';

    const business = await Business.findById(id).populate('owner');
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    let ownerUser = business.owner;

    if (!ownerUser) {
      // If no owner was linked, create new assigned user
      if (!ownerEmail || !newPassword) {
        return res.status(400).json({ success: false, message: 'Owner email and password are required to create credentials' });
      }
      ownerUser = await User.create({
        name: ownerName || business.name,
        email: ownerEmail.toLowerCase().trim(),
        password: newPassword.trim(),
        phone: ownerPhone || business.contact.phone,
        role: resolvedOwnerRole,
      });
      business.owner = ownerUser._id;
      await business.save();
    } else {
      if (ownerName && ownerName.trim()) ownerUser.name = ownerName.trim();
      if (ownerPhone !== undefined) ownerUser.phone = ownerPhone;
      if (ownerEmail && ownerEmail.toLowerCase().trim() !== ownerUser.email) {
        const cleanEmail = ownerEmail.toLowerCase().trim();
        const existing = await User.findOne({ email: cleanEmail });
        if (existing && existing._id.toString() !== ownerUser._id.toString()) {
          return res.status(400).json({ success: false, message: 'Email is already used by another account' });
        }
        ownerUser.email = cleanEmail;
      }
      if (newPassword && newPassword.trim().length >= 6) {
        ownerUser.password = newPassword.trim();
      }
      if (ownerRole !== undefined) {
        ownerUser.role = resolvedOwnerRole;
      }
      await ownerUser.save();
    }

    await syncBusinessAndOwnerState(business, User);
    ownerUser = await User.findById(ownerUser._id);

    await recordAuditLog({
      req,
      user: req.user,
      action: 'UPDATE CREDENTIALS',
      summary: `Updated login credentials for "${business.name}" (${ownerUser.email}${newPassword && newPassword.trim().length >= 6 ? ', password reset' : ''})`,
      targetType: 'Business',
      targetName: business.name,
    });

    res.status(200).json({
      success: true,
      message: 'Owner credentials updated successfully',
      owner: {
        id: ownerUser._id,
        name: ownerUser.name,
        email: ownerUser.email,
        phone: ownerUser.phone,
        role: ownerUser.role,
        isActive: ownerUser.isActive,
      },
    });
  } catch (err) {
    console.error('Update credentials error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error updating credentials' });
  }
};

// @desc    Get All Inquiries / Leads (Admin)
// @route   GET /api/admin/leads
// @access  Private (Role: 'admin')
exports.getLeadsAdmin = async (req, res) => {
  try {
    const leads = await Lead.find()
      .populate('business', 'name slug contact location')
      .sort({ createdAt: -1 })
      .limit(60);
    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching inquiries' });
  }
};

// @desc    Get Admin & Business Login Activity Logs (Admin Only)
// @route   GET /api/admin/activity-logs
// @access  Private (Role: 'admin')
exports.getActivityLogsAdmin = async (req, res) => {
  try {
    const logs = await AuditLog.find({ actorRole: { $in: ['admin', 'business'] } })
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching activity logs' });
  }
};

// @desc    Create a Category (Admin)
// @route   POST /api/admin/categories
// @access  Private (Role: 'admin')
exports.createCategory = async (req, res) => {
  try {
    const { name, icon, emoji, description, image, order, subcategories } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const cleanName = name.trim();
    let slug = cleanName
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-');

    const escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingCat = await Category.findOne({
      $or: [{ name: new RegExp(`^${escapedName}$`, 'i') }, { slug }],
    });
    if (existingCat) {
      return res.status(400).json({ success: false, message: `Category "${cleanName}" already exists` });
    }

    const resolvedCategoryImage = image ? await ensureCloudinaryUrl(image, 'vishwaas/categories') : '';

    const category = await Category.create({
      name: cleanName,
      slug,
      icon: icon || 'Layers',
      emoji: emoji || '',
      image: resolvedCategoryImage,
      description: description || '',
      subcategories: normalizeSubcategories(subcategories),
      order: order !== undefined ? Number(order) : 0,
      isActive: true,
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'CREATE CATEGORY',
      summary: `Created category "${category.name}"${category.subcategories?.length ? ` with ${category.subcategories.length} subcategories` : ''}`,
      targetType: 'Category',
      targetName: category.name,
    });

    res.status(201).json({
      success: true,
      message: `Category "${category.name}" created successfully`,
      data: category,
    });
  } catch (err) {
    console.error('Create category error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error creating category' });
  }
};

// @desc    Update a Category (Admin)
// @route   PUT /api/admin/categories/:id
// @access  Private (Role: 'admin')
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, emoji, description, image, order, isActive, subcategories } = req.body;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    if (name && name.trim()) category.name = name.trim();
    if (icon) category.icon = icon;
    if (emoji !== undefined) category.emoji = emoji;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = await ensureCloudinaryUrl(image, 'vishwaas/categories');
    if (subcategories !== undefined) category.subcategories = normalizeSubcategories(subcategories);
    if (order !== undefined) category.order = Number(order);
    if (isActive !== undefined) category.isActive = !!isActive;
    await category.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'UPDATE CATEGORY',
      summary: `Updated category "${category.name}" (${Array.isArray(category.subcategories) ? category.subcategories.length : 0} subcategories)`,
      targetType: 'Category',
      targetName: category.name,
    });

    res.status(200).json({ success: true, message: 'Category updated successfully', data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error updating category' });
  }
};

// @desc    Delete a Category (Admin)
// @route   DELETE /api/admin/categories/:id
// @access  Private (Role: 'admin')
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const businessCount = await Business.countDocuments({ category: id });
    if (businessCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category: ${businessCount} business(es) are currently assigned to it. Please reassign them first.`,
      });
    }

    await Category.findByIdAndDelete(id);

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE CATEGORY',
      summary: `Deleted category "${category.name}"`,
      targetType: 'Category',
      targetName: category.name,
    });

    res.status(200).json({ success: true, message: 'Category removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error deleting category' });
  }
};

// @desc    Add a new City (Admin)
// @route   POST /api/admin/cities
// @access  Private (Role: 'admin')
exports.createCity = async (req, res) => {
  try {
    const { name, district, popularAreas } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'City name is required' });
    }

    const cleanName = name.trim();
    const id = cleanName
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-');

    if (!id) {
      return res.status(400).json({ success: false, message: 'Please enter a valid city name' });
    }

    const escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingCity = await City.findOne({
      $or: [{ name: new RegExp(`^${escapedName}$`, 'i') }, { id }],
    });

    if (existingCity) {
      return res.status(400).json({ success: false, message: `City "${existingCity.name}" already exists` });
    }

    let areasList = Array.isArray(popularAreas)
      ? popularAreas.map((a) => String(a).trim()).filter(Boolean)
      : typeof popularAreas === 'string'
        ? popularAreas.split(',').map((a) => a.trim()).filter(Boolean)
        : [];

    if (areasList.length === 0) {
      areasList = [`All ${cleanName}`, 'Main Market', 'Bus Stand Road', 'Station Road'];
    } else if (!areasList[0].toLowerCase().startsWith('all ')) {
      areasList = [`All ${cleanName}`, ...areasList];
    }

    const totalCities = await City.countDocuments();
    const city = await City.create({
      id,
      name: cleanName,
      district: (district && district.trim()) || cleanName,
      popularAreas: areasList,
      order: totalCities,
      isActive: true,
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'ADD CITY',
      summary: `Added city "${city.name}" to the Karnataka directory`,
      targetType: 'City',
      targetName: city.name,
    });

    res.status(201).json({
      success: true,
      message: `City "${city.name}" added successfully`,
      data: city,
    });
  } catch (err) {
    console.error('Create city error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error creating city' });
  }
};

// @desc    Delete a City (Admin)
// @route   DELETE /api/admin/cities/:id
// @access  Private (Role: 'admin')
exports.deleteCity = async (req, res) => {
  try {
    const { id } = req.params;
    const city = await City.findOne({ $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { id }] });
    if (!city) {
      return res.status(404).json({ success: false, message: 'City not found' });
    }

    await City.findByIdAndDelete(city._id);

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE CITY',
      summary: `Removed city "${city.name}" from directory`,
      targetType: 'City',
      targetName: city.name,
    });

    res.status(200).json({ success: true, message: `City "${city.name}" removed successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error deleting city' });
  }
};

