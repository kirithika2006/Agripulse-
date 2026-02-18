const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    amount: { type: Number, required: true },
    interestRate: { type: Number, default: 5 }, // 5% default
    durationMonths: { type: Number, required: true },
    purpose: { type: String },
    status: { type: String, default: 'Pending' }, // Pending, Approved, Rejected, Paid
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Loan', loanSchema);
