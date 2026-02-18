const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    cropName: { type: String, required: true },
    sowingDate: { type: Date, default: Date.now },
    harvestDate: { type: Date },
    status: { type: String, default: 'Active' }, // Active, Harvested
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Crop', cropSchema);
