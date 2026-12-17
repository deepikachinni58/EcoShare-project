const mongoose = require('mongoose');

const bikeSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  available: {
    type: Boolean,
    default: true,
  },
  reservedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: undefined,
  },
  reservedAt: Date,
  location: {
    type: String,
    required: true,
    trim: true,
  },
  coordinates: {
    type: [Number],
    default: undefined,
  },
  returnLocations: {
    type: [String],
    default: [],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.models.Bike || mongoose.model('Bike', bikeSchema);
