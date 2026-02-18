const http = require('http');

const postData = JSON.stringify({
    farmerId: "65d4f1a2b3c4d5e6f7a8b9c0", // Mock ID
    cropName: "Wheat",
    sowingDate: "2023-11-01"
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/crops',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
        console.log(`BODY: ${chunk}`);
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

// Write data to request body
req.write(postData);
req.end();
