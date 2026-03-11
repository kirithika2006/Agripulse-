const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testDetection() {
    try {
        console.log('Testing Pest Detection API...');

        // Create a dummy image file for testing
        const dummyImagePath = path.join(__dirname, 'test_leaf.jpg');
        fs.writeFileSync(dummyImagePath, 'dummy content');

        const form = new FormData();
        form.append('image', fs.createReadStream(dummyImagePath));

        const response = await axios.post('http://localhost:5000/api/detect', form, {
            headers: {
                ...form.getHeaders(),
            },
        });

        console.log('API Response:', JSON.stringify(response.data, null, 2));

        if (response.data.success && response.data.result) {
            console.log('✅ Test Passed: API returned success and a result.');
        } else {
            console.log('❌ Test Failed: API did not return expected response.');
        }

        // Cleanup
        fs.unlinkSync(dummyImagePath);
    } catch (error) {
        console.error('❌ Test Failed with error:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
        console.log('\nNote: Make sure the server is running on http://localhost:5000 before running this test.');
    }
}

testDetection();
