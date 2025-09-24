const express = require('express');
const { ObjectId } = require('mongodb');
const { adminAuth } = require('../middleware/auth');
const Report = require('../models/Report');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const router = express.Router();

// Get all reports
router.get('/reports', adminAuth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const reports = await reportModel.findAll();
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update report status
router.put('/reports/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const reportModel = new Report(req.app.locals.db);
    const auditLogModel = new AuditLog(req.app.locals.db);
    
    await reportModel.updateStatus(req.params.id, status);
    
    // Log admin action
    await auditLogModel.create({
      adminId: new ObjectId(req.user._id),
      action: 'UPDATE_REPORT_STATUS',
      targetType: 'report',
      targetId: new ObjectId(req.params.id),
      details: { newStatus: status }
    });
    
    res.json({ message: 'Report status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const userModel = new User(req.app.locals.db);
    const users = await userModel.findAll();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user role
router.put('/users/:id/role', adminAuth, async (req, res) => {
  try {
    const { role } = req.body;
    const userModel = new User(req.app.locals.db);
    const auditLogModel = new AuditLog(req.app.locals.db);
    
    await userModel.updateRole(req.params.id, role);
    
    // Log admin action
    await auditLogModel.create({
      adminId: new ObjectId(req.user._id),
      action: 'UPDATE_USER_ROLE',
      targetType: 'user',
      targetId: new ObjectId(req.params.id),
      details: { newRole: role }
    });
    
    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deactivate user
router.put('/users/:id/deactivate', adminAuth, async (req, res) => {
  try {
    const userModel = new User(req.app.locals.db);
    const auditLogModel = new AuditLog(req.app.locals.db);
    
    await userModel.deactivateUser(req.params.id);
    
    // Log admin action
    await auditLogModel.create({
      adminId: new ObjectId(req.user._id),
      action: 'DEACTIVATE_USER',
      targetType: 'user',
      targetId: new ObjectId(req.params.id),
      details: {}
    });
    
    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get audit logs
router.get('/audit-logs', adminAuth, async (req, res) => {
  try {
    const auditLogModel = new AuditLog(req.app.locals.db);
    const logs = await auditLogModel.findAll();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get admin statistics
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const userModel = new User(req.app.locals.db);
    
    const reportStats = await reportModel.getStatistics();
    const users = await userModel.findAll();
    
    const userStats = {
      total: users.length,
      active: users.filter(u => u.isActive).length,
      admins: users.filter(u => u.role === 'admin').length,
      regularUsers: users.filter(u => u.role === 'user').length
    };
    
    res.json({
      reports: reportStats,
      users: userStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
