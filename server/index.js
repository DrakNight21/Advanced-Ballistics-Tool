const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

// --- IMPORTS FROM OTHER FILES ---
const authRoute = require('./routes/auth');   // The Login/Signup Routes
const Report = require('./models/Report');    // The Report Database Model

const app = express();

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS for image files specifically so the browser canvas can read them
app.use('/uploads', (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
}, express.static(path.join(__dirname, 'uploads')));

// --- DATABASE CONNECTION ---
mongoose.connect('mongodb://127.0.0.1:27017/ballisticsDB')
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Connection Error:", err));

// --- EVIDENCE MODEL (Defining it here for simplicity) ---
const EvidenceSchema = new mongoose.Schema({
    caseId: String,
    imageUrl: String
});
const Evidence = mongoose.model('Evidence', EvidenceSchema);

// --- FILE STORAGE CONFIGURATION (MULTER) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Ensure you have a folder named 'uploads' in your server directory!
        cb(null, 'uploads'); 
    },
    filename: (req, file, cb) => {
        // Name the file: Date + Original Name (to prevent duplicates)
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });


// ============================================
//                 API ROUTES
// ============================================

// 1. AUTHENTICATION ROUTES (Login/Register)
app.use('/api/auth', authRoute);

// 2. EVIDENCE ROUTES (Upload, Get, Delete)
//    -> POST: Upload new image
app.post('/api/evidence', upload.single('evidenceImage'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json("No file uploaded");
        
        const newEvidence = new Evidence({
            caseId: req.body.caseId,
            // Create the full URL so the frontend can display it
            imageUrl: `http://localhost:5000/uploads/${req.file.filename}`
        });
        
        const savedEvidence = await newEvidence.save();
        res.status(200).json(savedEvidence);
    } catch (err) {
        res.status(500).json(err);
    }
});

//    -> GET: Fetch all evidence
app.get('/api/evidence', async (req, res) => {
    try {
        const evidence = await Evidence.find();
        res.status(200).json(evidence);
    } catch (err) {
        res.status(500).json(err);
    }
});

//    -> DELETE: Remove evidence
app.delete('/api/evidence/:id', async (req, res) => {
    try {
        await Evidence.findByIdAndDelete(req.params.id);
        res.status(200).json("Evidence Deleted");
    } catch (err) {
        res.status(500).json(err);
    }
});

// 3. REPORT ROUTES (History Section)
//    -> POST: Save a new report
app.post('/api/reports', async (req, res) => {
    try {
        const newReport = new Report(req.body);
        const savedReport = await newReport.save();
        res.status(200).json(savedReport);
    } catch (err) {
        res.status(500).json(err);
    }
});

//    -> GET: Get all reports (Newest first)
app.get('/api/reports', async (req, res) => {
    try {
        const reports = await Report.find().sort({ date: -1 });
        res.status(200).json(reports);
    } catch (err) {
        res.status(500).json(err);
    }
});

//    -> DELETE: Delete a report
app.delete('/api/reports/:id', async (req, res) => {
    try {
        await Report.findByIdAndDelete(req.params.id);
        res.status(200).json("Report deleted");
    } catch (err) {
        res.status(500).json(err);
    }
});


// --- START SERVER ---
app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
});