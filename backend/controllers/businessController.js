const Business = require('../models/Business');
const User = require('../models/User');
const Category = require('../models/Category');
const VisitLog = require('../models/VisitLog');
const Lead = require('../models/Lead');
const Review = require('../models/Review');
const { ensureCloudinaryUrl } = require('../config/cloudinary');
const { buildActivePublicBusinessFilter, syncBusinessAndOwnerState } = require('../utils/subscriptionSync');

// Helper to create slug
const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// @desc    Get All Businesses with Filtering, Search & SEO Priority Sorting
// @route   GET /api/businesses
// @access  Public
exports.getBusinesses = async (req, res) => {
  try {
    const {
      search,
      category,
      area,
      city,
      rating,
      featured,
      page = 1,
      limit = 20,
      sortBy = 'seo', // 'seo' | 'rating' | 'reviews' | 'newest'
    } = req.query;

    const query = buildActivePublicBusinessFilter();

    // Search query (name, description, area, tags)
    if (search && search.trim() !== '') {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');
      query.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { tagline: searchRegex },
        { 'location.area': searchRegex },
        { categoryName: searchRegex },
        { subcategory: searchRegex },
        { tags: { $in: [searchRegex] } },
        { services: { $in: [searchRegex] } },
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      const categoryDoc = await Category.findOne({
        $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }],
      });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      } else {
        query.categorySlug = category.toLowerCase();
      }
    }

    // Area filter
    if (area && area !== 'all') {
      query['location.area'] = new RegExp(area, 'i');
    }

    // City filter
    if (city && city !== 'all') {
      if (/^(shivamogga|shimoga)$/i.test(city)) {
        query['location.city'] = new RegExp('Shimoga|Shivamogga', 'i');
      } else {
        query['location.city'] = new RegExp(city, 'i');
      }
    }

    // Rating filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Featured filter
    if (featured === 'true') {
      query.isFeatured = true;
    }

    // Determine sort order
    let sortOptions = {};
    if (sortBy === 'rating') {
      sortOptions = { rating: -1, isFeatured: -1, priorityScore: -1 };
    } else if (sortBy === 'reviews') {
      sortOptions = { reviewsCount: -1, rating: -1 };
    } else if (sortBy === 'newest') {
      sortOptions = { createdAt: -1 };
    } else {
      // SEO Default: Subscribed active businesses rank ON TOP!
      sortOptions = {
        isFeatured: -1,
        priorityScore: -1,
        rating: -1,
        'metrics.totalViews': -1,
        createdAt: -1,
      };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const total = await Business.countDocuments(query);
    const businesses = await Business.find(query)
      .populate('category', 'name slug icon emoji')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Update dynamic subscription status in background
    businesses.forEach((b) => b.updateSubscriptionStatus());

    res.status(200).json({
      success: true,
      count: businesses.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: businesses,
    });
  } catch (err) {
    console.error('Error fetching businesses:', err);
    res.status(500).json({ success: false, message: 'Server error fetching businesses' });
  }
};

// @desc    Get Featured Businesses (Top Sponsored / Verified)
// @route   GET /api/businesses/featured
// @access  Public
exports.getFeaturedBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({
      ...buildActivePublicBusinessFilter(),
      isFeatured: true,
    })
      .populate('category', 'name slug icon emoji')
      .sort({ priorityScore: -1, rating: -1 })
      .limit(8);

    res.status(200).json({
      success: true,
      count: businesses.length,
      data: businesses,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error fetching featured businesses' });
  }
};

// @desc    Get Single Business by Slug or ID & Increment View
// @route   GET /api/businesses/:slug
// @access  Public
exports.getBusinessBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const isId = slug.match(/^[0-9a-fA-F]{24}$/);
    const query = isId ? { _id: slug } : { slug: slug.toLowerCase() };

    const business = await Business.findOne(query).populate('category', 'name slug icon emoji');

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    // Refresh subscription status & sync owner credential state
    const { status } = await syncBusinessAndOwnerState(business, User);

    // Hide expired or unapproved businesses from public viewers
    if (
      business.status !== 'approved' ||
      status === 'expired' ||
      new Date(business.subscription.expiryDate) <= new Date()
    ) {
      return res.status(404).json({
        success: false,
        message: 'This business listing is currently unavailable because its subscription has expired.',
      });
    }

    if (req.query.track !== '0') {
      // Increment page views metric
      business.metrics.totalViews = (business.metrics.totalViews || 0) + 1;
      await business.save();

      // Log the view asynchronously in VisitLog
      VisitLog.create({
        business: business._id,
        action: 'view',
        userAgent: req.headers['user-agent'] || '',
        ip: req.ip || '',
        referrer: req.headers.referer || '',
      }).catch((err) => console.error('VisitLog error:', err.message));
    }

    // Fetch latest reviews for this business
    const reviews = await Review.find({ business: business._id }).sort({ createdAt: -1 }).limit(10);

    // Fetch related active businesses in same category
    const related = await Business.find({
      category: business.category,
      _id: { $ne: business._id },
      ...buildActivePublicBusinessFilter(),
    })
      .limit(4)
      .select('name slug tagline media rating reviewsCount location categoryName');

    res.status(200).json({
      success: true,
      data: business,
      reviews,
      related,
    });
  } catch (err) {
    console.error('Error fetching business by slug:', err);
    res.status(500).json({ success: false, message: 'Server error fetching business details' });
  }
};

// @desc    Track Customer Action (Call, WhatsApp, Website, Directions)
// @route   POST /api/businesses/:id/track
// @access  Public
exports.trackClick = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'call' | 'whatsapp' | 'website' | 'directions' | 'view'

    if (!['call', 'whatsapp', 'website', 'directions', 'view'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action type' });
    }

    const business = await Business.findById(id);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    // Increment corresponding metric
    if (action === 'call') {
      business.metrics.callClicks = (business.metrics.callClicks || 0) + 1;
    } else if (action === 'whatsapp') {
      business.metrics.whatsappClicks = (business.metrics.whatsappClicks || 0) + 1;
    } else if (action === 'website') {
      business.metrics.websiteClicks = (business.metrics.websiteClicks || 0) + 1;
    } else if (action === 'directions') {
      business.metrics.directionsClicks = (business.metrics.directionsClicks || 0) + 1;
    } else if (action === 'view') {
      business.metrics.totalViews = (business.metrics.totalViews || 0) + 1;
    }

    await business.save();

    // Log the visit event
    await VisitLog.create({
      business: business._id,
      action,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip || '',
      referrer: req.headers.referer || '',
    });

    res.status(200).json({
      success: true,
      message: `Action "${action}" recorded successfully`,
      metrics: business.metrics,
    });
  } catch (err) {
    console.error('Error tracking click:', err);
    res.status(500).json({ success: false, message: 'Server error tracking interaction' });
  }
};

// @desc    Get Logged-in Business Owner's Profile & Dashboard Analytics
// @route   GET /api/businesses/my/dashboard
// @access  Private (Role: 'business')
exports.getMyBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: req.user.id }).populate('category', 'name slug icon emoji');

    if (!business) {
      return res.status(404).json({ success: false, message: 'No business found for this account' });
    }

    const { status, diffDays } = business.updateSubscriptionStatus();
    await business.save();

    // Fetch recent inquiries/leads
    const leads = await Lead.find({ business: business._id }).sort({ createdAt: -1 }).limit(10);

    // Fetch recent visit actions breakdown
    const recentActivity = await VisitLog.find({ business: business._id })
      .sort({ createdAt: -1 })
      .limit(20);

    // Group activity count by action
    const activitySummary = await VisitLog.aggregate([
      { $match: { business: business._id } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      business,
      subscriptionSummary: {
        status,
        daysRemaining: diffDays,
        isExpiringSoon: diffDays <= 15 && diffDays > 0,
        isExpired: diffDays <= 0,
        planDuration: business.subscription.planDuration,
        amount: business.subscription.amount,
        registeredDate: business.subscription.registeredDate,
        expiryDate: business.subscription.expiryDate,
      },
      metrics: business.metrics,
      leads,
      recentActivity,
      activitySummary,
    });
  } catch (err) {
    console.error('Error fetching business dashboard:', err);
    res.status(500).json({ success: false, message: 'Server error fetching business dashboard' });
  }
};

// @desc    Update Logged-in Business Profile
// @route   PUT /api/businesses/my/profile
// @access  Private (Role: 'business')
exports.updateMyBusiness = async (req, res) => {
  try {
    let business = await Business.findOne({ owner: req.user.id });

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    const {
      name,
      category,
      subcategory,
      tagline,
      description,
      contact,
      location,
      workingHours,
      services,
      amenities,
      tags,
      media,
      seo,
    } = req.body;

    if (name && name !== business.name) {
      business.name = name;
    }
    if (req.user.role === 'admin') {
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
      if (subcategory !== undefined) business.subcategory = String(subcategory).trim();
    }
    if (tagline !== undefined) business.tagline = tagline;
    if (description !== undefined) business.description = description;

    if (contact) {
      business.contact = { ...business.contact.toObject(), ...contact };
    }
    if (location) {
      business.location = { ...business.location.toObject(), ...location };
    }
    if (workingHours) business.workingHours = workingHours;
    if (services) business.services = services;
    if (amenities) business.amenities = amenities;
    if (tags) business.tags = tags;
    if (media) {
      const updatedMedia = { ...business.media.toObject(), ...media };
      if (updatedMedia.coverImage) {
        updatedMedia.coverImage = await ensureCloudinaryUrl(updatedMedia.coverImage, 'vishwaas/businesses/covers');
      }
      if (updatedMedia.logo) {
        updatedMedia.logo = await ensureCloudinaryUrl(updatedMedia.logo, 'vishwaas/businesses/logos');
      }
      if (Array.isArray(updatedMedia.gallery)) {
        updatedMedia.gallery = await Promise.all(
          updatedMedia.gallery.filter(Boolean).map((item) => ensureCloudinaryUrl(item, 'vishwaas/businesses/gallery'))
        );
      }
      business.media = updatedMedia;
    }
    if (seo) {
      business.seo = { ...business.seo.toObject(), ...seo };
    }

    await business.save();
    await business.populate('category', 'name slug icon emoji');

    res.status(200).json({
      success: true,
      message: 'Business profile updated successfully',
      business,
    });
  } catch (err) {
    console.error('Error updating business:', err);
    res.status(500).json({ success: false, message: 'Server error updating business profile' });
  }
};
