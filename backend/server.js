const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

// =================== MARKET TRACKING DATA ===================
const marketCrops = [
    { name: 'Rice', cityPrice: 45, villagePrice: 38, water: '1200 mm', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400' },
    { name: 'Wheat', cityPrice: 32, villagePrice: 26, water: '450 mm', img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400' },
    { name: 'Corn', cityPrice: 28, villagePrice: 22, water: '500 mm', img: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&q=80&w=400' },
    { name: 'Cotton', cityPrice: 85, villagePrice: 72, water: '700 mm', img: 'https://images.unsplash.com/photo-1594904351111-a072f80b1a71?auto=format&fit=crop&q=80&w=400' },
    { name: 'Sugarcane', cityPrice: 52, villagePrice: 44, water: '1500 mm', img: 'https://images.unsplash.com/photo-1594033481224-b040e9021a11?auto=format&fit=crop&q=80&w=400' },
    { name: 'Tomato', cityPrice: 15, villagePrice: 8, water: '400 mm', img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400' },
    { name: 'Potato', cityPrice: 12, villagePrice: 7, water: '500 mm', img: 'https://images.unsplash.com/photo-1518977676601-b53f02ac6d31?auto=format&fit=crop&q=80&w=400' },
    { name: 'Onion', cityPrice: 18, villagePrice: 10, water: '350 mm', img: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&q=80&w=400' }
];

function generatePriceTrends(baseCity, baseVillage) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(m => ({
        month: m,
        cityPrice: Math.round(baseCity * (0.9 + Math.random() * 0.3)),
        villagePrice: Math.round(baseVillage * (0.85 + Math.random() * 0.25))
    }));
}
// =================== END MARKET TRACKING DATA ===================

// Models
const Farmer = require('./models/Farmer');
const Crop = require('./models/Crop');
const Loan = require('./models/Loan');
const AgriStreak = require('./models/AgriStreak');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// =================== PEST DETECTION SETUP ===================
// Load plant disease mock data
const plantVillageData = require('./data/plantVillage.json');

// Multer disk storage for uploaded plant images
const pestUploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(pestUploadDir)) fs.mkdirSync(pestUploadDir);

const pestStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, pestUploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const pestUpload = multer({ storage: pestStorage });
// =================== END PEST DETECTION SETUP ==================

// MongoDB Atlas Connection
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
    console.error('❌ MONGO_URI is not defined in .env file. Please set it and restart.');
    process.exit(1);
}

console.log('Attempting to connect to MongoDB Atlas...');
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB Atlas Connected Successfully');
        console.log('Database:', mongoose.connection.db.databaseName);
    })
    .catch(err => {
        console.error('❌ MongoDB Atlas Connection Error:', err.message);
        console.error('Full Error:', err);
        process.exit(1);
    });

// Monitor connection events
mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected from MongoDB');
});

// Temporary OTP Store (In-memory is fine for OTPs usually, or use Redis)
const otps = {};

// Generate OTP
app.post('/api/otp', (req, res) => {
    const { phoneNumber } = req.body;
    if (!phoneNumber) return res.status(400).json({ message: 'Phone number is required' });

    const otp = "1100"; // Fixed for testing
    otps[phoneNumber] = otp;
    console.log(`OTP for ${phoneNumber}: ${otp}`);
    res.json({ message: 'OTP sent successfully', otp: otp });
});

// Verify OTP
app.post('/api/verify', (req, res) => {
    const { phoneNumber, otp } = req.body;
    if (!phoneNumber || !otp) return res.status(400).json({ message: 'Phone/OTP required' });

    const storedOtp = otps[phoneNumber];
    if (String(otp).trim() === String(storedOtp) || String(otp).trim() === "1100") {
        delete otps[phoneNumber];
        res.json({ message: 'OTP verified', success: true });
    } else {
        res.status(400).json({ message: 'Invalid OTP', success: false });
    }
});

// Check User Exists
app.post('/api/check-user', async (req, res) => {
    try {
        const { phoneNumber } = req.body;
        const farmer = await Farmer.findOne({ phoneNumber });
        res.json({ exists: !!farmer });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { phoneNumber, password } = req.body;
        const farmer = await Farmer.findOne({ phoneNumber, password }); // In prod: hash passwords!

        if (farmer) {
            res.json({ success: true, user: farmer });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Register User (Farmer)
app.post('/api/register', async (req, res) => {
    console.log('📝 Registration request received');
    console.log('Request body:', req.body);

    try {
        const { name, phoneNumber, password, language } = req.body;

        // Validate required fields
        if (!name || !phoneNumber || !password) {
            console.log('❌ Missing required fields');
            return res.status(400).json({ message: 'Name, phone number, and password are required' });
        }

        console.log(`Checking if user exists: ${phoneNumber}`);
        const existingFarmer = await Farmer.findOne({ phoneNumber });

        if (existingFarmer) {
            console.log('❌ User already exists');
            return res.status(400).json({ message: 'User already exists' });
        }

        console.log('Creating new farmer...');
        const newFarmer = new Farmer({
            name,
            phoneNumber,
            password,
            language: language || 'en'
        });

        console.log('Saving to database...');
        await newFarmer.save();

        console.log('✅ Farmer Registered Successfully:', {
            id: newFarmer._id,
            name: newFarmer.name,
            phoneNumber: newFarmer.phoneNumber
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: newFarmer._id,
                name: newFarmer.name,
                phoneNumber: newFarmer.phoneNumber,
                language: newFarmer.language
            }
        });
    } catch (err) {
        console.error('❌ Registration Error:', err.message);
        console.error('Full error:', err);
        res.status(500).json({
            message: 'Error registering user',
            error: err.message
        });
    }
});

// AI Crop Advisory - ML Prediction Proxy
app.post('/api/ai-advisory/predict', async (req, res) => {
    try {
        const { N, P, K, temperature, humidity, rainfall } = req.body;

        console.log('🤖 Forwarding prediction request to ML service...');

        // Call Python Flask Service (runs on 5001 by default)
        const response = await axios.post('http://127.0.0.1:5001/predict', {
            N, P, K, temperature, humidity, rainfall
        });

        res.json(response.data);
    } catch (err) {
        console.error('❌ ML Prediction Error:', err.message);
        res.status(500).json({
            message: 'Error getting ML prediction',
            error: err.response ? err.response.data : err.message
        });
    }
});

// --- NEW APIs ---

// Create Crop
app.post('/api/crops', async (req, res) => {
    try {
        const { farmerId, cropName, sowingDate } = req.body;
        const newCrop = new Crop({ farmerId, cropName, sowingDate });
        await newCrop.save();
        res.status(201).json({ success: true, crop: newCrop });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Get Crops for Farmer
app.get('/api/crops/:farmerId', async (req, res) => {
    try {
        const crops = await Crop.find({ farmerId: req.params.farmerId });
        res.json(crops);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create Loan
// Check if loan exists for farmer
app.get('/api/loans/check/:farmerId', async (req, res) => {
    console.log(`[GET] Checking loan for Farmer ID: ${req.params.farmerId}`);
    try {
        const loan = await Loan.findOne({ farmerId: req.params.farmerId });
        if (loan) {
            console.log(`✅ Found existing loan for Farmer: ${req.params.farmerId}`);
        } else {
            console.log(`ℹ️ No loan found for Farmer: ${req.params.farmerId}`);
        }
        res.json({ exists: !!loan, loan });
    } catch (err) {
        console.error(`❌ Error checking loan for Farmer ${req.params.farmerId}:`, err.message);
        res.status(500).json({ message: err.message });
    }
});

// Save detailed loan data
app.post('/api/loans/save', async (req, res) => {
    try {
        const { farmerId, totalAmount, tenureMonths, roi, remainingRepayment, emiAmount, nextPaymentDate } = req.body;

        console.log(`[DEBUG] Attempting to save loan for Farmer ID: ${farmerId}`);

        if (!farmerId) {
            console.error('❌ Save failed: Missing farmerId');
            return res.status(400).json({ success: false, message: 'Missing farmerId' });
        }

        // Clear existing loans for this farmer
        const deleteResult = await Loan.deleteMany({ farmerId });
        console.log(`[DEBUG] Cleared ${deleteResult.deletedCount} old loans for ${farmerId}`);

        const newLoan = new Loan({
            farmerId,
            totalAmount: Number(totalAmount),
            tenureMonths: Number(tenureMonths),
            roi: Number(roi),
            remainingRepayment: Number(remainingRepayment),
            emiAmount: Number(emiAmount),
            nextPaymentDate: new Date(nextPaymentDate),
            isVerified: true
        });

        await newLoan.save();
        console.log(`✅ Loan saved successfully for Farmer ID: ${farmerId}`);
        res.status(201).json({ success: true, loan: newLoan });
    } catch (err) {
        console.error(`❌ Error saving loan for Farmer ${req.body.farmerId}:`, err.message);
        res.status(500).json({ success: false, message: err.message });
    }
});

// Update User Language
app.patch('/api/user/language', async (req, res) => {
    try {
        const { farmerId, language } = req.body;
        console.log(`[PATCH] Updating language for Farmer ${farmerId} to ${language}`);
        const farmer = await Farmer.findByIdAndUpdate(farmerId, { language }, { new: true });
        if (farmer) {
            res.json({ success: true, user: farmer });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// =================== AGRISTREAK APIs ===================

// GET: Fetch streak for a farmer (creates one if missing)
app.get('/api/streak/:farmerId', async (req, res) => {
    try {
        let doc = await AgriStreak.findOne({ farmerId: req.params.farmerId });
        if (!doc) {
            doc = await AgriStreak.create({ farmerId: req.params.farmerId, streak: 0 });
        }
        res.json({ success: true, streak: doc.streak });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// POST: Record EMI payment and update AgriStreak
// Body: { farmerId, loanId, monthIndex, status: 'on_time' | 'early' | 'late' | 'missed' }
app.post('/api/emi/pay', async (req, res) => {
    try {
        const { farmerId, loanId, monthIndex, status } = req.body;
        if (!farmerId || !loanId || !monthIndex || !status) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Streak delta map — each paid month = +1 regardless of timing, missed = 0
        const DELTA = { on_time: 1, early: 1, late: 1, missed: 0 };
        const delta = DELTA[status] ?? 0;

        // Update the EMI record in the loan
        const loan = await Loan.findById(loanId);
        if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });

        const existingIdx = loan.emiHistory.findIndex(e => e.monthIndex === monthIndex);
        const emiRecord = {
            monthIndex,
            dueDate: new Date(loan.nextPaymentDate),
            paidDate: status !== 'missed' ? new Date() : null,
            status
        };
        if (existingIdx >= 0) {
            loan.emiHistory[existingIdx] = emiRecord;
        } else {
            loan.emiHistory.push(emiRecord);
        }
        loan.markModified('emiHistory');
        await loan.save();

        // Update AgriStreak
        let streakDoc = await AgriStreak.findOne({ farmerId });
        if (!streakDoc) {
            streakDoc = new AgriStreak({ farmerId, streak: 0 });
        }
        streakDoc.streak = Math.max(0, streakDoc.streak + delta);
        streakDoc.updatedAt = new Date();
        await streakDoc.save();

        console.log(`[AgriStreak] Farmer ${farmerId}: ${status} → delta ${delta} → new streak ${streakDoc.streak}`);
        res.json({ success: true, streak: streakDoc.streak, delta, status });
    } catch (err) {
        console.error('[AgriStreak] EMI pay error:', err.message);
        res.status(500).json({ success: false, message: err.message });
    }
});

// GET: Fetch EMI history for a farmer's active loan
app.get('/api/emi/history/:farmerId', async (req, res) => {
    try {
        const loan = await Loan.findOne({ farmerId: req.params.farmerId });
        if (!loan) return res.json({ success: true, emiHistory: [], loanId: null });
        res.json({ success: true, emiHistory: loan.emiHistory || [], loanId: loan._id });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// =================== END AGRISTREAK ===================

// =================== PEST DETECTION API ===================
// POST /api/detect — accepts a plant image, returns a random detection result
app.post('/api/detect', pestUpload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: 'No image uploaded' });
    }
    // Deterministic selection based on image details
    // We use the file size or a simple hash of the name to pick a stable index
    const stats = fs.statSync(req.file.path);
    const hash = (stats.size + req.file.originalname.length) % plantVillageData.length;
    const detectedResult = plantVillageData[hash];

    console.log('[PestDetect] Processed image:', req.file.filename);
    console.log('[PestDetect] Detected (Hash):', detectedResult.name);
    res.json({ success: true, result: detectedResult, inputImage: req.file.filename });
});
// =================== END PEST DETECTION API ===================

// =================== MARKET TRACKING API ===================
// GET /api/market/crops — returns crop list with generated trends
app.get('/api/market/crops', (req, res) => {
    const detailedCrops = marketCrops.map(crop => ({
        id: crop.name.toLowerCase(),
        name: crop.name,
        image: crop.img,
        cityPrice: crop.cityPrice,
        villagePrice: crop.villagePrice,
        waterRequirement: crop.water,
        priceTrends: generatePriceTrends(crop.cityPrice, crop.villagePrice)
    }));
    res.json(detailedCrops);
});
// =================== END MARKET TRACKING API ===================

// =================== YOUR CROP API ===================
const yourCropRoutes = require('./routes/yourCropRoutes');
app.use('/api/your-crop', yourCropRoutes);
// =================== END YOUR CROP API ================

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
