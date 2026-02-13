const http = require('http');

function postRequest(path, data, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 8081,
            path: '/api' + path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        if (token) {
            options.headers['Authorization'] = 'Bearer ' + token;
        }

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, body: body });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        req.write(data);
        req.end();
    });
}

async function runTest() {
    try {
        // 1. Login
        console.log("Attempting Login...");
        const loginData = JSON.stringify({
            username: "user",
            password: "password"
        });

        const loginRes = await postRequest('/auth/signin', loginData);
        console.log("Login Status:", loginRes.statusCode);
        console.log("Login Body:", loginRes.body);

        if (loginRes.statusCode !== 200) {
            console.error("Login failed!");
            return;
        }

        const token = JSON.parse(loginRes.body).token;
        console.log("Got Token:", token.substring(0, 20) + "...");

        // 2. Create Project
        console.log("\nAttempting Create Project...");
        const projectData = JSON.stringify({
            name: "Test Project via Script " + Date.now(),
            description: "Created by automated test script",
            status: "ACTIVE", // Enum value
            startDate: new Date().toISOString().split('T')[0] // YYYY-MM-DD
        });

        const createRes = await postRequest('/projects', projectData, token);
        console.log("Create Project Status:", createRes.statusCode);
        console.log("Create Project Body:", createRes.body);

    } catch (error) {
        console.error("Test Script Error:", error);
    }
}

runTest();
