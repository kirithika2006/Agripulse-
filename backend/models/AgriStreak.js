const mongoose = require('mongoose');

const agriStreakSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, unique: true },
    streak: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AgriStreak', agriStreakSchema);
