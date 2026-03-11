const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });
const MONGO_URI = process.env.MONGO_URI;

console.log('Testing MongoDB connection...');
console.log('URI:', MONGO_URI ? 'Defined' : 'NOT DEFINED');

if (!MONGO_URI) {
    console.error('❌ MONGO_URI is missing');
    process.exit(1);
}

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ Success: Connected to MongoDB');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error: Could not connect to MongoDB');
        console.error('Reason:', err.message);
        process.exit(1);
    });
