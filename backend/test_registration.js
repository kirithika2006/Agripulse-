const http = require('http');

const testRegistration = () => {
    const postData = JSON.stringify({
        name: "Test Farmer",
        phoneNumber: "9999888877",
        password: "test123",
        language: "en"
    });

    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/register',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    console.log('Testing registration API...');
    console.log('Payload:', postData);

    const req = http.request(options, (res) => {
        console.log(`\nStatus Code: ${res.statusCode}`);

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('Response:', data);
            try {
                const parsed = JSON.parse(data);
                console.log('Parsed Response:', JSON.stringify(parsed, null, 2));
            } catch (e) {
                console.log('Could not parse response as JSON');
            }
        });
    });

    req.on('error', (e) => {
        console.error(`Error: ${e.message}`);
    });

    req.write(postData);
    req.end();
};

testRegistration();
