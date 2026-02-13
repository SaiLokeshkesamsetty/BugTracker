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
    const username = `user_${timestamp}`;
    const email = `user_${timestamp}@example.com`;
    const password = "password123";

    try {
        console.log(`\n=== Starting Auth Verification for ${username} ===`);

        // 1. Signup
        console.log("\n1. Attempting Signup...");
        const signupData = JSON.stringify({
            username: username,
            email: email,
            password: password,
            roles: ["user"] // Explicitly requesting 'user' role, though default should also work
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
        const roles = JSON.parse(loginRes.body).roles;
        console.log("Got Token.");
        console.log("Assigned Roles:", roles);

        if (!roles.includes("ROLE_USER")) {
            console.warn("WARNING: Expected ROLE_USER but got:", roles);
        }

        // 3. Create Project
        console.log("\n3. Attempting Create Project...");
        const projectData = JSON.stringify({
            name: "Refactor Test Project " + timestamp,
            description: "Created by verification script",
            status: "ACTIVE",
            startDate: new Date().toISOString().split('T')[0]
        });

        const createOptions = {
            hostname: 'localhost',
            port: 8081,
            path: '/api/projects',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
                'Content-Length': Buffer.byteLength(projectData)
            }
        };

        const createRes = await request(createOptions, projectData);
        console.log("Create Project Status:", createRes.statusCode);

        if (createRes.statusCode === 200) {
            console.log("SUCCESS: Project created.");
        } else {
            console.error("FAILURE: Could not create project. Body:", createRes.body);
        }

    } catch (error) {
        console.error("Test Script Error:", error);
    }
}

runTest();
