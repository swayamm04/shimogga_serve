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
  getLeadsAdmin,
  getActivityLogsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and role === 'admin'
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/businesses', getAdminBusinesses);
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

module.exports = router;
