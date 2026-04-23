const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// @route   GET /api/grievances/search?title=xyz
// @desc    Search grievances by title
// @access  Private
router.get('/search', async (req, res) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Please provide a search title' });
    }

    const grievances = await Grievance.find({
      student: req.student._id,
      title: { $regex: title, $options: 'i' }
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: grievances.length,
      data: grievances
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @route   POST /api/grievances
// @desc    Submit a new grievance
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ success: false, message: 'Please provide title, description, and category' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      student: req.student._id
    });

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully!',
      data: grievance
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @route   GET /api/grievances
// @desc    Get all grievances of logged-in student
// @access  Private
router.get('/', async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.student._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: grievances.length,
      data: grievances
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @route   GET /api/grievances/:id
// @desc    Get grievance by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    // Check ownership
    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this grievance' });
    }

    res.json({ success: true, data: grievance });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @route   PUT /api/grievances/:id
// @desc    Update grievance
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    let grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this grievance' });
    }

    grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Grievance updated successfully!',
      data: grievance
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// @route   DELETE /api/grievances/:id
// @desc    Delete grievance
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this grievance' });
    }

    await grievance.deleteOne();

    res.json({ success: true, message: 'Grievance deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

module.exports = router;
