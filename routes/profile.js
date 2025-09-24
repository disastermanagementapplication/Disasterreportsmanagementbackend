const express = require('express');
const { auth } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Get user profile
router.get('/', auth, async (req, res) => {
  try {
    const user = { ...req.user, password: undefined };
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/', auth, async (req, res) => {
  try {
    const userModel = new User(req.app.locals.db);
    const updatedUser = await userModel.updateById(req.user._id, req.body);
    
    res.json({
      message: 'Profile updated successfully',
      user: { ...updatedUser, password: undefined }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
