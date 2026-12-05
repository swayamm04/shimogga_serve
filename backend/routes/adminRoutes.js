const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAdminBusinesses,
  createBusinessAdmin,
  updateBusinessAdmin,
  updateBusinessCredentialsAdmin,
  deleteBusinessAdmin,
  getUsersAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  createCity,
  deleteCity,
  getBannersAdmin,
  createBannerAdmin,
  updateBannerAdmin,
  deleteBannerAdmin,
  reorderBannersAdmin,
  getSubscriptionPlansAdmin,
  createSubscriptionPlanAdmin,
  updateSubscriptionPlanAdmin,
  deleteSubscriptionPlanAdmin,
  getLocalBrandsAdmin,
  createLocalBrandAdmin,
  updateLocalBrandAdmin,
  deleteLocalBrandAdmin,
  backupBusinessesAdmin,
  importBusinessesAdmin,
  clearDataAdmin,
  getLeadsAdmin,
  getActivityLogsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and role === 'admin'
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/businesses', getAdminBusinesses);
router.get('/businesses/backup', backupBusinessesAdmin);
router.post('/businesses/import', importBusinessesAdmin);
router.post('/businesses', createBusinessAdmin);
router.put('/businesses/:id', updateBusinessAdmin);
router.put('/businesses/:id/credentials', updateBusinessCredentialsAdmin);
router.delete('/businesses/:id', deleteBusinessAdmin);
router.get('/users', getUsersAdmin);
router.get('/leads', getLeadsAdmin);
router.get('/activity-logs', getActivityLogsAdmin);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.post('/cities', createCity);
router.delete('/cities/:id', deleteCity);
router.get('/banners', getBannersAdmin);
router.post('/banners', createBannerAdmin);
router.put('/banners/reorder', reorderBannersAdmin);
router.put('/banners/:id', updateBannerAdmin);
router.delete('/banners/:id', deleteBannerAdmin);
router.get('/subscription-plans', getSubscriptionPlansAdmin);
router.post('/subscription-plans', createSubscriptionPlanAdmin);
router.put('/subscription-plans/:id', updateSubscriptionPlanAdmin);
router.delete('/subscription-plans/:id', deleteSubscriptionPlanAdmin);
router.get('/local-brands', getLocalBrandsAdmin);
router.post('/local-brands', createLocalBrandAdmin);
router.put('/local-brands/:id', updateLocalBrandAdmin);
router.delete('/local-brands/:id', deleteLocalBrandAdmin);
router.post('/clear-data', clearDataAdmin);

module.exports = router;
