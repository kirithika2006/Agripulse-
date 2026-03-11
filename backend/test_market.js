const axios = require('axios');

async function testMarketAPI() {
    try {
        console.log('Testing Market Tracking API...');
        const response = await axios.get('http://localhost:5000/api/market/crops');

        console.log('API Response Status:', response.status);
        console.log('Number of crops returned:', response.data.length);

        if (response.data.length > 0) {
            const firstCrop = response.data[0];
            console.log('First Crop Sample:', {
                name: firstCrop.name,
                cityPrice: firstCrop.cityPrice,
                trendsCount: firstCrop.priceTrends.length
            });
            console.log('✅ Test Passed: Backend integrated and returning market data.');
        } else {
            console.log('❌ Test Failed: API returned empty list.');
        }
    } catch (error) {
        console.error('❌ Test Failed with error:', error.message);
    }
}

testMarketAPI();
