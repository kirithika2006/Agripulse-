const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Models
const Farmer = require('./models/Farmer');
const Crop = require('./models/Crop');
const Loan = require('./models/Loan');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB Connection with Enhanced Error Handling
console.log('Attempting to connect to MongoDB...');
mongoose.connect('mongodb://127.0.0.1:27017/agripulse')
    .then(() => {
        console.log('✅ MongoDB Connected Successfully');
        console.log('Database:', mongoose.connection.db.databaseName);
    })
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err.message);
        console.error('Full Error:', err);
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
app.post('/api/loans', async (req, res) => {
    try {
        const { farmerId, amount, durationMonths, purpose } = req.body;
        const newLoan = new Loan({ farmerId, amount, durationMonths, purpose });
        await newLoan.save();
        res.status(201).json({ success: true, loan: newLoan });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Get Loans for Farmer
app.get('/api/loans/:farmerId', async (req, res) => {
    try {
        const loans = await Loan.find({ farmerId: req.params.farmerId });
        res.json(loans);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
