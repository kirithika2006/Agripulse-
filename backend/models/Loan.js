const mongoose = require('mongoose');

const emiRecordSchema = new mongoose.Schema({
    monthIndex: { type: Number, required: true },   // 1-based month number
    dueDate: { type: Date, required: true },
    paidDate: { type: Date },
    status: {
        type: String,
        enum: ['on_time', 'early', 'late', 'missed', 'pending'],
        default: 'pending'
    }
}, { _id: false });

const loanSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    totalAmount: { type: Number, required: true },
    tenureMonths: { type: Number, required: true },
    roi: { type: Number, required: true },
    remainingRepayment: { type: Number, required: true },
    emiAmount: { type: Number, required: true },
    nextPaymentDate: { type: Date, required: true },
    isVerified: { type: Boolean, default: true },
    emiHistory: { type: [emiRecordSchema], default: [] },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Loan', loanSchema);
