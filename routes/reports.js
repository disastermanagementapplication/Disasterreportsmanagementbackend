const express = require('express');
const { ObjectId } = require('mongodb');
const { auth } = require('../middleware/auth');
const Report = require('../models/Report');

const router = express.Router();

// Get user's reports
router.get('/', auth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const reports = await reportModel.findByUserId(req.user._id);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new report
router.post('/', auth, async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      userId: new ObjectId(req.user._id)
    };
    
    const reportModel = new Report(req.app.locals.db);
    const report = await reportModel.create(reportData);
    
    res.status(201).json({
      message: 'Report submitted successfully',
      report
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single report
router.get('/:id', auth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const report = await reportModel.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check if user owns the report
    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update report
router.put('/:id', auth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const report = await reportModel.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check if user owns the report
    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updatedReport = await reportModel.updateById(req.params.id, req.body);
    res.json({
      message: 'Report updated successfully',
      report: updatedReport
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete report
router.delete('/:id', auth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const report = await reportModel.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check if user owns the report
    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await reportModel.deleteById(req.params.id);
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics
router.get('/stats/data', auth, async (req, res) => {
  try {
    const reportModel = new Report(req.app.locals.db);
    const stats = await reportModel.getStatistics();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
