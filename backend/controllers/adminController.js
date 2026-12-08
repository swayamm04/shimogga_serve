const fs = require('fs');
const path = require('path');
const Business = require('../models/Business');
const User = require('../models/User');
const Category = require('../models/Category');
const City = require('../models/City');
const Banner = require('../models/Banner');
const LocalBrand = require('../models/LocalBrand');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Lead = require('../models/Lead');
const VisitLog = require('../models/VisitLog');
const AuditLog = require('../models/AuditLog');
const Review = require('../models/Review');
const { ensureCloudinaryUrl } = require('../config/cloudinary');
const { syncBusinessAndOwnerState, syncAllBusinessSubscriptions } = require('../utils/subscriptionSync');
const { recordAuditLog } = require('../utils/auditLogger');

const BACKUP_DIR = path.join(__dirname, '..', 'backups');
const BACKUP_FILE_PATH = path.join(BACKUP_DIR, 'vishwaas-businesses-backup.json');

async function buildBusinessesBackupPayload() {
  const businesses = await Business.find({})
    .populate('category', 'name slug icon emoji subcategories')
    .populate('owner', 'name email phone role')
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  return {
    app: 'Vishwaas',
    version: 1,
    exportedAt: new Date().toISOString(),
    count: businesses.length,
    businesses: businesses.map((b) => ({
      name: b.name,
      slug: b.slug,
      categoryName: b.categoryName || b.category?.name || 'Local Business',
      categorySlug: b.category?.slug || '',
      subcategory: b.subcategory || '',
      tagline: b.tagline || '',
      description: b.description || '',
      contact: b.contact || {},
      location: b.location || {},
      services: Array.isArray(b.services) ? b.services : [],
      amenities: Array.isArray(b.amenities) ? b.amenities : [],
      tags: Array.isArray(b.tags) ? b.tags : [],
      workingHours: Array.isArray(b.workingHours) ? b.workingHours : [],
      media: b.media || {},
      subscription: b.subscription || {},
      isVerified: b.isVerified !== undefined ? b.isVerified : true,
      isFeatured: b.isFeatured !== undefined ? b.isFeatured : true,
      status: b.status || 'approved',
      owner: b.owner
        ? {
            name: b.owner.name || b.name,
            email: b.owner.email || b.contact?.email || '',
            phone: b.owner.phone || b.contact?.phone || '',
            role: b.owner.role || 'business',
          }
        : undefined,
    })),
  };
}

async function writeBusinessesBackupSnapshot() {
  try {
    const payload = await buildBusinessesBackupPayload();
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }
    fs.writeFileSync(BACKUP_FILE_PATH, JSON.stringify(payload, null, 2), 'utf8');
    return payload;
  } catch (err) {
    console.warn('Business auto-backup notice:', err.message);
    return null;
  }
}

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
          totalDirections: { $sum: '$metrics.directionsClicks' },
        },
      },
    ]);
    const platformTraffic = viewsAgg.length > 0 ? viewsAgg[0] : { totalViews: 0, totalCalls: 0, totalWhatsapp: 0, totalWebsite: 0, totalDirections: 0 };

    // Total Leads
    const totalLeads = await Lead.countDocuments();

    // Recently Added Businesses (latest 8)
    const recentlyAdded = await Business.find()
      .populate('category', 'name icon emoji')
      .populate('owner', 'name email phone role isActive')
      .sort({ createdAt: -1, _id: -1 })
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
      .sort({ createdAt: -1, _id: -1 })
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
        ...(contact.facebook !== undefined ? { facebook: String(contact.facebook).trim() } : {}),
        ...(contact.instagram !== undefined ? { instagram: String(contact.instagram).trim() } : {}),
        ...(contact.youtube !== undefined ? { youtube: String(contact.youtube).trim() } : {}),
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

    writeBusinessesBackupSnapshot().catch(() => {});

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

    writeBusinessesBackupSnapshot().catch(() => {});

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
      facebook,
      instagram,
      youtube,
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
      planId,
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

    // Subscription Duration Dates & Pricing
    const now = new Date();
    const expiryDate = new Date(now);
    let resolvedDurationLabel = String(planDuration || '1 year').trim();
    let planAmount = amount !== undefined && amount !== null ? Number(amount) : undefined;

    if (planId) {
      const selectedPlan = await SubscriptionPlan.findById(planId);
      if (selectedPlan) {
        resolvedDurationLabel =
          selectedPlan.durationLabel ||
          `${selectedPlan.durationValue} ${selectedPlan.durationUnit}${selectedPlan.durationValue === 1 ? '' : 's'}`;
        if (planAmount === undefined || Number.isNaN(planAmount)) {
          planAmount = Number(selectedPlan.price) || 0;
        }
      }
    }

    const durationMatch = resolvedDurationLabel.match(/^(\d+)\s*(day|days|month|months|year|years)$/i);
    if (durationMatch) {
      const qty = Math.max(1, parseInt(durationMatch[1], 10));
      const unitRaw = durationMatch[2].toLowerCase();
      if (unitRaw.startsWith('day')) {
        expiryDate.setDate(now.getDate() + qty);
        if (planAmount === undefined) planAmount = 999;
      } else if (unitRaw.startsWith('month')) {
        expiryDate.setMonth(now.getMonth() + qty);
        if (planAmount === undefined) planAmount = qty === 6 ? 4999 : 999 * qty;
      } else {
        expiryDate.setFullYear(now.getFullYear() + qty);
        if (planAmount === undefined) planAmount = 8999 * qty;
      }
    } else if (resolvedDurationLabel === '1 month') {
      expiryDate.setMonth(now.getMonth() + 1);
      if (planAmount === undefined) planAmount = 999;
    } else if (resolvedDurationLabel === '6 months') {
      expiryDate.setMonth(now.getMonth() + 6);
      if (planAmount === undefined) planAmount = 4999;
    } else {
      expiryDate.setFullYear(now.getFullYear() + 1);
      if (planAmount === undefined) planAmount = 8999;
    }
    if (planAmount === undefined || Number.isNaN(planAmount)) {
      planAmount = 8999;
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
        facebook: facebook ? String(facebook).trim() : '',
        instagram: instagram ? String(instagram).trim() : '',
        youtube: youtube ? String(youtube).trim() : '',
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
        planDuration: resolvedDurationLabel,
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
      summary: `Created business "${business.name}" in ${city} (${resolvedDurationLabel} plan, login: ${cleanEmail})`,
      targetType: 'Business',
      targetName: business.name,
    });

    writeBusinessesBackupSnapshot().catch(() => {});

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

// @desc    Get all Hero Banners (Admin)
// @route   GET /api/admin/banners
// @access  Private (Role: 'admin')
exports.getBannersAdmin = async (req, res) => {
  try {
    const banners = await Banner.find({}).sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, count: banners.length, data: banners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error fetching banners' });
  }
};

// @desc    Create a Hero Banner (Admin)
// @route   POST /api/admin/banners
// @access  Private (Role: 'admin')
exports.createBannerAdmin = async (req, res) => {
  try {
    const { title, subtitle, image, accentColor, linkUrl, order, isActive } = req.body;
    if (!image || !String(image).trim()) {
      return res.status(400).json({ success: false, message: 'Banner image is required' });
    }

    const resolvedImage = await ensureCloudinaryUrl(String(image).trim(), 'vishwaas/banners');
    const totalBanners = await Banner.countDocuments();
    const cleanTitle = title ? String(title).trim() : '';

    const banner = await Banner.create({
      title: cleanTitle,
      subtitle: subtitle ? String(subtitle).trim() : '',
      badgeText: 'Vishwaas Verified',
      image: resolvedImage,
      accentColor: accentColor && String(accentColor).trim() ? String(accentColor).trim() : '#044324',
      linkUrl: linkUrl ? String(linkUrl).trim() : '',
      order: order !== undefined && order !== '' ? Number(order) : totalBanners,
      isActive: isActive !== undefined ? !!isActive : true,
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'ADD BANNER',
      summary: `Added hero banner${banner.title ? ` "${banner.title}"` : ''}`,
      targetType: 'Banner',
      targetName: banner.title || 'Hero Banner',
    });

    res.status(201).json({
      success: true,
      message: `Banner${banner.title ? ` "${banner.title}"` : ''} added successfully`,
      data: banner,
    });
  } catch (err) {
    console.error('Create banner error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error creating banner' });
  }
};

// @desc    Update a Hero Banner (Admin)
// @route   PUT /api/admin/banners/:id
// @access  Private (Role: 'admin')
exports.updateBannerAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, image, accentColor, linkUrl, order, isActive } = req.body;
    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    if (title !== undefined) banner.title = String(title).trim();
    if (subtitle !== undefined) banner.subtitle = String(subtitle).trim();
    banner.badgeText = 'Vishwaas Verified';
    if (image !== undefined && String(image).trim()) {
      banner.image = await ensureCloudinaryUrl(String(image).trim(), 'vishwaas/banners');
    }
    if (accentColor !== undefined && String(accentColor).trim()) banner.accentColor = String(accentColor).trim();
    if (linkUrl !== undefined) banner.linkUrl = String(linkUrl).trim();
    if (order !== undefined && order !== '') banner.order = Number(order);
    if (isActive !== undefined) banner.isActive = !!isActive;

    await banner.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'UPDATE BANNER',
      summary: `Updated hero banner${banner.title ? ` "${banner.title}"` : ''}`,
      targetType: 'Banner',
      targetName: banner.title || 'Hero Banner',
    });

    res.status(200).json({
      success: true,
      message: `Banner${banner.title ? ` "${banner.title}"` : ''} updated successfully`,
      data: banner,
    });
  } catch (err) {
    console.error('Update banner error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error updating banner' });
  }
};

// @desc    Delete a Hero Banner (Admin)
// @route   DELETE /api/admin/banners/:id
// @access  Private (Role: 'admin')
exports.deleteBannerAdmin = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    await Banner.findByIdAndDelete(banner._id);

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE BANNER',
      summary: `Removed hero banner "${banner.title}"`,
      targetType: 'Banner',
      targetName: banner.title,
    });

    res.status(200).json({ success: true, message: `Banner "${banner.title}" removed successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error deleting banner' });
  }
};

// @desc    Reorder Hero Banners (Admin)
// @route   PUT /api/admin/banners/reorder
// @access  Private (Role: 'admin')
exports.reorderBannersAdmin = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'orderedIds array is required' });
    }

    await Promise.all(
      orderedIds.map((id, idx) =>
        Banner.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );

    const updated = await Banner.find({}).sort({ order: 1, createdAt: 1 });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'REORDER BANNERS',
      summary: `Reordered ${orderedIds.length} hero slider banners`,
      targetType: 'Banner',
      targetName: 'Hero Slider Order',
    });

    res.status(200).json({
      success: true,
      message: 'Banner slide order saved successfully',
      data: updated,
    });
  } catch (err) {
    console.error('Reorder banners error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error reordering banners' });
  }
};

// @desc    Get All Dynamic Subscription Plans (Admin)
// @route   GET /api/admin/subscription-plans
exports.getSubscriptionPlansAdmin = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find({}).sort({ durationUnit: 1, durationValue: 1, price: 1, createdAt: 1 });
    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching subscription plans' });
  }
};

// @desc    Create Dynamic Subscription Plan (Admin)
// @route   POST /api/admin/subscription-plans
exports.createSubscriptionPlanAdmin = async (req, res) => {
  try {
    const durationValue = parseInt(req.body.durationValue, 10);
    const durationUnit = req.body.durationUnit === 'year' ? 'year' : 'month';
    const price = Number(req.body.price);

    if (!durationValue || durationValue < 1) {
      return res.status(400).json({ success: false, message: 'Duration number must be at least 1' });
    }
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).json({ success: false, message: 'Valid plan price is required' });
    }

    const total = await SubscriptionPlan.countDocuments();
    const plan = await SubscriptionPlan.create({
      durationValue,
      durationUnit,
      price,
      order: total,
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'CREATE SUBSCRIPTION PLAN',
      summary: `Added subscription plan "${plan.durationLabel}" for ₹${plan.price}`,
      targetType: 'SubscriptionPlan',
      targetId: String(plan._id),
      targetName: `${plan.durationLabel} - ₹${plan.price}`,
    });

    res.status(201).json({ success: true, data: plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error creating subscription plan' });
  }
};

// @desc    Update Dynamic Subscription Plan (Admin)
// @route   PUT /api/admin/subscription-plans/:id
exports.updateSubscriptionPlanAdmin = async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Subscription plan not found' });
    }
    const durationValue = parseInt(req.body.durationValue, 10);
    const durationUnit = req.body.durationUnit === 'year' ? 'year' : 'month';
    const price = Number(req.body.price);

    if (!durationValue || durationValue < 1) {
      return res.status(400).json({ success: false, message: 'Duration number must be at least 1' });
    }
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).json({ success: false, message: 'Valid plan price is required' });
    }

    plan.durationValue = durationValue;
    plan.durationUnit = durationUnit;
    plan.price = price;
    await plan.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'UPDATE SUBSCRIPTION PLAN',
      summary: `Updated subscription plan to "${plan.durationLabel}" for ₹${plan.price}`,
      targetType: 'SubscriptionPlan',
      targetId: String(plan._id),
      targetName: `${plan.durationLabel} - ₹${plan.price}`,
    });

    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error updating subscription plan' });
  }
};

// @desc    Delete Dynamic Subscription Plan (Admin)
// @route   DELETE /api/admin/subscription-plans/:id
exports.deleteSubscriptionPlanAdmin = async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Subscription plan not found' });
    }

    await plan.deleteOne();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE SUBSCRIPTION PLAN',
      summary: `Removed subscription plan "${plan.durationLabel}" (₹${plan.price})`,
      targetType: 'SubscriptionPlan',
      targetId: req.params.id,
      targetName: `${plan.durationLabel} - ₹${plan.price}`,
    });

    res.status(200).json({ success: true, message: 'Subscription plan deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error deleting subscription plan' });
  }
};

// @desc    Get All Local Brands (Admin)
// @route   GET /api/admin/local-brands
exports.getLocalBrandsAdmin = async (req, res) => {
  try {
    const brands = await LocalBrand.find({}).sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, count: brands.length, data: brands });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching local brands' });
  }
};

// @desc    Create Local Brand (Admin)
// @route   POST /api/admin/local-brands
exports.createLocalBrandAdmin = async (req, res) => {
  try {
    const { name, logo, linkUrl, cities, order, isActive } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Brand name is required' });
    }
    if (!logo || !String(logo).trim()) {
      return res.status(400).json({ success: false, message: 'Brand logo is required' });
    }

    const resolvedLogo = await ensureCloudinaryUrl(String(logo).trim(), 'vishwaas/local-brands');
    const resolvedCities = Array.isArray(cities)
      ? cities.map((c) => String(c || '').trim()).filter(Boolean)
      : [];
    const total = await LocalBrand.countDocuments();

    const brand = await LocalBrand.create({
      name: String(name).trim(),
      logo: resolvedLogo,
      linkUrl: linkUrl ? String(linkUrl).trim() : '',
      cities: resolvedCities,
      order: order !== undefined ? Number(order) : total,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    await recordAuditLog({
      req,
      user: req.user,
      action: 'CREATE LOCAL BRAND',
      summary: `Added local brand "${brand.name}"`,
      targetType: 'LocalBrand',
      targetId: String(brand._id),
      targetName: brand.name,
    });

    res.status(201).json({ success: true, data: brand });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error creating local brand' });
  }
};

// @desc    Update Local Brand (Admin)
// @route   PUT /api/admin/local-brands/:id
exports.updateLocalBrandAdmin = async (req, res) => {
  try {
    const brand = await LocalBrand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Local brand not found' });
    }

    const { name, logo, linkUrl, cities, order, isActive } = req.body;
    if (name !== undefined && String(name).trim()) brand.name = String(name).trim();
    if (logo !== undefined && String(logo).trim()) {
      brand.logo = await ensureCloudinaryUrl(String(logo).trim(), 'vishwaas/local-brands');
    }
    if (linkUrl !== undefined) brand.linkUrl = String(linkUrl).trim();
    if (cities !== undefined) {
      brand.cities = Array.isArray(cities)
        ? cities.map((c) => String(c || '').trim()).filter(Boolean)
        : [];
    }
    if (order !== undefined) brand.order = Number(order);
    if (isActive !== undefined) brand.isActive = Boolean(isActive);

    await brand.save();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'UPDATE LOCAL BRAND',
      summary: `Updated local brand "${brand.name}"`,
      targetType: 'LocalBrand',
      targetId: String(brand._id),
      targetName: brand.name,
    });

    res.status(200).json({ success: true, data: brand });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Server error updating local brand' });
  }
};

// @desc    Delete Local Brand (Admin)
// @route   DELETE /api/admin/local-brands/:id
exports.deleteLocalBrandAdmin = async (req, res) => {
  try {
    const brand = await LocalBrand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Local brand not found' });
    }

    await brand.deleteOne();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'DELETE LOCAL BRAND',
      summary: `Deleted local brand "${brand.name}"`,
      targetType: 'LocalBrand',
      targetId: req.params.id,
      targetName: brand.name,
    });

    res.status(200).json({ success: true, message: 'Local brand deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error deleting local brand' });
  }
};

// @desc    Generate & Save Business Backup JSON (Admin)
// @route   GET /api/admin/businesses/backup
exports.backupBusinessesAdmin = async (req, res) => {
  try {
    const payload = await buildBusinessesBackupPayload();
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }
    fs.writeFileSync(BACKUP_FILE_PATH, JSON.stringify(payload, null, 2), 'utf8');

    await recordAuditLog({
      req,
      user: req.user,
      action: 'BACKUP BUSINESSES',
      summary: `Created JSON backup of ${payload.count} business listings`,
      targetType: 'Business',
      targetName: `Backup (${payload.count})`,
    });

    res.status(200).json({
      success: true,
      backupPath: 'backend/backups/vishwaas-businesses-backup.json',
      data: payload,
    });
  } catch (err) {
    console.error('Business backup error:', err);
    res.status(500).json({ success: false, message: 'Server error creating business backup' });
  }
};

// @desc    Import Businesses from Backup JSON File (Admin)
// @route   POST /api/admin/businesses/import
exports.importBusinessesAdmin = async (req, res) => {
  try {
    const rawList = Array.isArray(req.body)
      ? req.body
      : Array.isArray(req.body?.businesses)
        ? req.body.businesses
        : Array.isArray(req.body?.data)
          ? req.body.data
          : [];
    const mode = req.body?.mode === 'upsert' ? 'upsert' : 'skip';

    if (rawList.length === 0) {
      return res.status(400).json({ success: false, message: 'Backup file does not contain any business records' });
    }

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const errors = [];

    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i] || {};
      const bizName = String(item.name || '').trim();
      const bizPhone = String(item.contact?.phone || item.phone || '').trim();
      if (!bizName) {
        skippedCount++;
        errors.push(`Row ${i + 1}: missing business name`);
        continue;
      }

      const catName = String(item.categoryName || item.category?.name || 'Local Services').trim();
      const catSlugRaw =
        String(item.categorySlug || item.category?.slug || '').trim() ||
        catName.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-');
      let catDoc = null;
      if (catSlugRaw) catDoc = await Category.findOne({ slug: catSlugRaw });
      if (!catDoc && catName) {
        catDoc = await Category.findOne({ name: new RegExp(`^${catName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
      }
      if (!catDoc) {
        catDoc = await Category.create({
          name: catName,
          slug: catSlugRaw || `category-${Date.now()}-${i}`,
          icon: 'Building2',
          subcategories: item.subcategory ? [String(item.subcategory).trim()] : [],
        });
      }

      const cityName = String(item.location?.city || item.city || 'Shivamogga').trim();
      if (cityName) {
        const citySlug = cityName.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-');
        const existingCity = await City.findOne({ $or: [{ slug: citySlug }, { name: new RegExp(`^${cityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }] });
        if (!existingCity) {
          await City.create({ name: cityName, slug: citySlug }).catch(() => {});
        }
      }

      const cleanCitySlug = cityName.toLowerCase().replace(/[^\w]/g, '') || 'karnataka';
      const cleanNameSlug = bizName.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-') || `business-${i + 1}`;
      const baseSlug = String(item.slug || `${cleanNameSlug}-${cleanCitySlug}`).trim();

      const existingBySlug = await Business.findOne({ slug: baseSlug });
      if (existingBySlug && mode === 'skip') {
        skippedCount++;
        continue;
      }

      const fallbackEmail = `${cleanNameSlug}.${i + 1}@imported.vishwaas.local`.toLowerCase();
      const ownerEmail = String(item.owner?.email || item.contact?.email || fallbackEmail).toLowerCase().trim();
      let ownerUser = await User.findOne({ email: ownerEmail });
      if (!ownerUser) {
        ownerUser = await User.create({
          name: String(item.owner?.name || bizName).trim(),
          email: ownerEmail,
          password: String(item.owner?.password || 'Vishwaas@123'),
          phone: String(item.owner?.phone || bizPhone || ''),
          role: 'business',
        });
      }

      const now = new Date();
      const defaultExpiry = new Date(now);
      defaultExpiry.setFullYear(now.getFullYear() + 1);
      const subRaw = item.subscription || {};
      const parsedExpiry = subRaw.expiryDate ? new Date(subRaw.expiryDate) : defaultExpiry;

      const payloadData = {
        name: bizName,
        owner: ownerUser._id,
        category: catDoc._id,
        categoryName: catDoc.name || catName,
        subcategory: String(item.subcategory || '').trim(),
        tagline: String(item.tagline || '').trim(),
        description: String(item.description || '').trim(),
        contact: {
          phone: bizPhone || '+91 94481 00000',
          alternatePhone: String(item.contact?.alternatePhone || '').trim(),
          whatsapp: String(item.contact?.whatsapp || bizPhone || '').trim(),
          email: String(item.contact?.email || ownerEmail).trim(),
          website: String(item.contact?.website || '').trim(),
          facebook: String(item.contact?.facebook || '').trim(),
          instagram: String(item.contact?.instagram || '').trim(),
          youtube: String(item.contact?.youtube || '').trim(),
        },
        location: {
          address: String(item.location?.address || `${item.location?.area || 'Central'}, ${cityName}`).trim(),
          area: String(item.location?.area || 'Central').trim(),
          city: cityName,
          state: String(item.location?.state || 'Karnataka').trim(),
          pincode: String(item.location?.pincode || '577201').trim(),
          googleMapUrl: String(item.location?.googleMapUrl || '').trim(),
        },
        services: normalizeStringList(item.services),
        amenities: normalizeStringList(item.amenities),
        tags: normalizeStringList(item.tags),
        workingHours:
          Array.isArray(item.workingHours) && item.workingHours.length > 0
            ? item.workingHours
            : [
                { day: 'Mon - Sat', openTime: '09:00 AM', closeTime: '08:00 PM', isClosed: false },
                { day: 'Sunday', openTime: '', closeTime: '', isClosed: true },
              ],
        media: {
          coverImage:
            String(item.media?.coverImage || '').trim() ||
            'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
          logo:
            String(item.media?.logo || '').trim() ||
            'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80',
          gallery: Array.isArray(item.media?.gallery) ? item.media.gallery.filter(Boolean) : [],
        },
        subscription: {
          planDuration: String(subRaw.planDuration || '1 year').trim(),
          amount: Number(subRaw.amount) || 8999,
          registeredDate: subRaw.registeredDate ? new Date(subRaw.registeredDate) : now,
          startDate: subRaw.startDate ? new Date(subRaw.startDate) : now,
          expiryDate: Number.isNaN(parsedExpiry.getTime()) ? defaultExpiry : parsedExpiry,
          status: subRaw.status || 'active',
          paymentStatus: subRaw.paymentStatus || 'paid',
        },
        isVerified: item.isVerified !== undefined ? Boolean(item.isVerified) : true,
        isFeatured: item.isFeatured !== undefined ? Boolean(item.isFeatured) : true,
        status: item.status || 'approved',
      };

      if (existingBySlug && mode === 'upsert') {
        Object.assign(existingBySlug, payloadData);
        await existingBySlug.save();
        updatedCount++;
      } else {
        let finalSlug = baseSlug;
        let suffix = 1;
        while (await Business.findOne({ slug: finalSlug })) {
          finalSlug = `${baseSlug}-${suffix++}`;
        }
        await Business.create({ ...payloadData, slug: finalSlug });
        createdCount++;
      }
    }

    await writeBusinessesBackupSnapshot();

    await recordAuditLog({
      req,
      user: req.user,
      action: 'IMPORT BUSINESSES',
      summary: `Imported backup file: ${createdCount} added, ${updatedCount} updated, ${skippedCount} skipped`,
      targetType: 'Business',
      targetName: `Import (${createdCount + updatedCount})`,
    });

    res.status(200).json({
      success: true,
      created: createdCount,
      updated: updatedCount,
      skipped: skippedCount,
      errors,
      message: `Import complete: ${createdCount} added, ${updatedCount} updated, ${skippedCount} skipped.`,
    });
  } catch (err) {
    console.error('Business import error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error importing businesses' });
  }
};

// @desc    Clear Selected Directory Data (Admin Only — Destructive)
// @route   POST /api/admin/clear-data
exports.clearDataAdmin = async (req, res) => {
  try {
    const targets = Array.isArray(req.body?.targets) ? req.body.targets : [];
    const allowed = new Set(['businesses', 'categories', 'cities', 'banners', 'activityLogs']);
    const validTargets = targets.filter((t) => allowed.has(t));

    if (validTargets.length === 0) {
      return res.status(400).json({ success: false, message: 'Select at least one data section to clear' });
    }

    const clearedLabels = [];

    if (validTargets.includes('businesses')) {
      await writeBusinessesBackupSnapshot().catch(() => {});
      await Review.deleteMany({});
      await Lead.deleteMany({});
      await VisitLog.deleteMany({});
      await Business.deleteMany({});
      await User.deleteMany({ role: 'business' });
      clearedLabels.push('Businesses');
    }

    if (validTargets.includes('categories')) {
      await Category.deleteMany({});
      clearedLabels.push('Categories');
    }

    if (validTargets.includes('cities')) {
      await City.deleteMany({});
      clearedLabels.push('Cities');
    }

    if (validTargets.includes('banners')) {
      await Banner.deleteMany({});
      clearedLabels.push('Hero Banners');
    }

    if (validTargets.includes('activityLogs')) {
      await AuditLog.deleteMany({});
      clearedLabels.push('Activity Logs');
    }

    await recordAuditLog({
      req,
      user: req.user,
      action: validTargets.includes('activityLogs') && validTargets.length === 1
        ? 'CLEAR ACTIVITY LOGS'
        : 'CLEAR DIRECTORY DATA',
      summary: `Cleared selected data sections: ${clearedLabels.join(', ')}`,
      targetType: 'System',
      targetName: clearedLabels.join(', '),
    });

    res.status(200).json({
      success: true,
      cleared: clearedLabels,
      message: `Successfully cleared: ${clearedLabels.join(', ')}`,
    });
  } catch (err) {
    console.error('Clear data error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error clearing data' });
  }
};

