const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    caseA: String,
    caseB: String,
    mismatch: Number,
    score: Number,
    status: String,
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', ReportSchema);