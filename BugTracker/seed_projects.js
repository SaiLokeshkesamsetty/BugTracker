const http = require('http');

const projects = [
    { name: "Website Redesign", description: "Overhaul of corporate website.", status: "ACTIVE" },
    { name: "Mobile App", description: "iOS and Android application.", status: "ACTIVE" },
    { name: "Internal Tools", description: "HR and Finance internal dashboards.", status: "COMPLETED" }
];

const postProject = (data) => {
    const options = {
        hostname: 'localhost',
        port: 8081,
        path: '/api/projects',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(JSON.stringify(data))
        }
    };

    const req = http.request(options, (res) => {
        console.log(`Status: ${res.statusCode}`);
        res.on('data', (d) => {
            process.stdout.write(d);
        });
    });

    req.on('error', (e) => {
        console.error(`Problem with request: ${e.message}`);
    });

    req.write(JSON.stringify(data));
    req.end();
};

projects.forEach(p => postProject(p));
