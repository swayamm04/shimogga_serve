const express = require('express');
const router = express.Router();
const LocalBrand = require('../models/LocalBrand');

// @desc    Get active local brands for homepage marquee
// @route   GET /api/local-brands
// @access  Public
router.get('/', async (req, res) => {
  try {
    const cityParam = String(req.query.city || '').trim();
    const filter = { isActive: true };
    if (cityParam && cityParam.toLowerCase() !== 'all') {
      const lower = cityParam.toLowerCase();
      const cityAliases =
        lower === 'shivamogga' || lower === 'shimoga'
          ? ['Shivamogga', 'Shimoga']
          : [cityParam];
      const regexes = cityAliases.map(
        (c) => new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
      );
      filter.$or = [
        { cities: { $size: 0 } },
        { cities: { $exists: false } },
        { cities: { $in: regexes } },
      ];
    }
    const brands = await LocalBrand.find(filter).sort({ order: 1, createdAt: 1 });
    res.status(200).json({
      success: true,
      count: brands.length,
      data: brands,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching local brands',
    });
  }
});

module.exports = router;
