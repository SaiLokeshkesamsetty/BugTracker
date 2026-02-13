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
    try {
        console.log(`\n=== Verifying Seeded Team Members ===`);

        // 1. Login as Admin to get token (or use any user since we allowed all)
        // Let's use the new 'dev1' to test their login too!
        console.log("\n1. Attempting Login as dev1...");
        const loginData = JSON.stringify({
            username: "dev1",
            password: "password"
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
        if (loginRes.statusCode !== 200) {
            console.error("Login Failed for dev1. Status:", loginRes.statusCode);
            console.error("Body:", loginRes.body);
            return; // Exit
        }

        const token = JSON.parse(loginRes.body).token;
        console.log("Login Success. Got Token.");

        // 2. Fetch Users
        console.log("\n2. Fetching User List...");
        const teamOptions = {
            hostname: 'localhost',
            port: 8081,
            path: '/api/users',
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        };

        const teamRes = await request(teamOptions);
        if (teamRes.statusCode === 200) {
            const users = JSON.parse(teamRes.body);
            console.log(`SUCCESS: Found ${users.length} users.`);
            users.forEach(u => console.log(`- ${u.username} (${u.roles.join(', ')})`));

            const expected = ['dev1', 'dev2', 'tester1', 'tester2', 'tester3'];
            const found = users.map(u => u.username);
            const missing = expected.filter(e => !found.includes(e));

            if (missing.length === 0) {
                console.log("\nALL EXPECTED TEAM MEMBERS PRESENT.");
            } else {
                console.error("\nMISSING MEMBERS:", missing);
            }

        } else {
            console.error("FAILURE: Could not access Team List.", teamRes.statusCode);
        }

    } catch (error) {
        console.error("Test Script Error:", error);
    }
}

runTest();
