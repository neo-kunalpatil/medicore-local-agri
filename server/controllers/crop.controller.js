const axios = require('axios');

const CROP_SERVICE_URL = process.env.CROP_SERVICE_URL || 'http://localhost:5001';

exports.predict = async (req, res) => {
  try {
    const payload = req.body;
    const resp = await axios.post(`${CROP_SERVICE_URL}/predict`, payload, {
      headers: { 'Content-Type': 'application/json' }
    });
    return res.json(resp.data);
  } catch (err) {
    console.error('Crop prediction error:', err.message || err);
    const message = err.response && err.response.data ? err.response.data : err.message;
    return res.status(500).json({ success: false, message });
  }
};
const Crop = require('../models/Crop.model');

exports.createCrop = async (req, res) => {
  try {
    const crop = new Crop({ ...req.body, farmer: req.user.id });
    await crop.save();
    res.status(201).json(crop);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCrops = async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    
    const crops = await Crop.find(filter).populate('farmer', 'name email');
    res.json(crops);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id).populate('farmer', 'name email phone');
    if (!crop) return res.status(404).json({ message: 'Crop not found' });
    res.json(crop);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateCrop = async (req, res) => {
  try {
    const crop = await Crop.findOneAndUpdate(
      { _id: req.params.id, farmer: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!crop) return res.status(404).json({ message: 'Crop not found' });
    res.json(crop);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findOneAndDelete({ _id: req.params.id, farmer: req.user.id });
    if (!crop) return res.status(404).json({ message: 'Crop not found' });
    res.json({ message: 'Crop deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
