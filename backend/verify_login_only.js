const http = require('http');

function request(options, data = null) {
    return new Promise((resolve, reject) => {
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

        if (data) {
            req.write(data);
        }
        req.end();
    });
}

async function runTest() {
    const timestamp = Date.now();
    const username = `user_local_${timestamp}`;
    const email = `user_local_${timestamp}@example.com`;
    const password = "password123";

    try {
        console.log(`\n=== Starting Auth Only Verification for ${username} ===`);

        // 1. Signup
        console.log("\n1. Attempting Signup...");
        const signupData = JSON.stringify({
            username: username,
            email: email,
            password: password,
            roles: ["user"]
        });

        const signupOptions = {
            hostname: 'localhost',
            port: 8081,
            path: '/api/auth/signup',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(signupData)
            }
        };

        const signupRes = await request(signupOptions, signupData);
        console.log("Signup Status:", signupRes.statusCode);
        console.log("Signup Body:", signupRes.body);

        if (signupRes.statusCode !== 200) {
            throw new Error("Signup Failed");
        }

        // 2. Login
        console.log("\n2. Attempting Login...");
        const loginData = JSON.stringify({
            username: username,
            password: password
        });

        const loginOptions = {
            hostname: 'localhost',
            port: 8081,
            path: '/api/auth/signin',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(loginData)
            }
        };

        const loginRes = await request(loginOptions, loginData);
        console.log("Login Status:", loginRes.statusCode);

        if (loginRes.statusCode !== 200) {
            console.log("Login Body:", loginRes.body);
            throw new Error("Login Failed");
        }

        const token = JSON.parse(loginRes.body).token;
        console.log("Got Token.");
        console.log("SUCCESS: Auth is working.");

    } catch (error) {
        console.error("Test Script Error:", error);
    }
}

runTest();
