const http = require('http');

const runTest = (name, payload, expectedStatus, expectedCheck) => {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/bfhl',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(payload))
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const result = {
                    name,
                    status: res.statusCode,
                    body: JSON.parse(data),
                    passed: false
                };

                if (res.statusCode === expectedStatus) {
                    if (expectedCheck(result.body)) {
                        result.passed = true;
                    }
                }
                resolve(result);
            });
        });

        req.on('error', (e) => {
            console.error(`Problem with request '${name}': ${e.message}`);
            resolve({ name, passed: false, error: e.message });
        });

        req.write(JSON.stringify(payload));
        req.end();
    });
};

const runHealthCheck = () => {
    return new Promise((resolve) => {
        http.get('http://localhost:3000/health', (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                const body = JSON.parse(data);
                resolve({
                    name: "Health Check",
                    passed: res.statusCode === 200 && body.is_success === true,
                    body
                });
            });
        });
    });
};

const main = async () => {
    console.log("Starting Test Suite...\n");

    const tests = [
        // 1. Fibonacci
        runTest("Fibonacci Normal", { fibonacci: 8 }, 200, (b) => b.is_success && b.data.length === 8 && b.data[7] === 13),
        runTest("Fibonacci Edge (1)", { fibonacci: 1 }, 200, (b) => b.is_success && b.data.length === 1 && b.data[0] === 0),
        runTest("Fibonacci Invalid (String)", { fibonacci: "abc" }, 400, (b) => !b.is_success),

        // 2. Prime
        runTest("Prime Normal", { prime: [2, 3, 4, 5, 6] }, 200, (b) => b.is_success && JSON.stringify(b.data) === JSON.stringify([2, 3, 5])),
        runTest("Prime Mixed Types", { prime: ["7", 8, 11.5, 13] }, 200, (b) => b.is_success && b.data.includes(7) && b.data.includes(13)),

        // 3. LCM
        runTest("LCM Normal", { lcm: [12, 15, 75] }, 200, (b) => b.is_success && b.data === 300),

        // 4. HCF
        runTest("HCF Normal", { hcf: [24, 36, 48] }, 200, (b) => b.is_success && b.data === 12),

        // 5. Constraints (Exactly One Key)
        runTest("Constraint: Two Keys", { fibonacci: 5, prime: [2, 3] }, 400, (b) => !b.is_success && b.message.includes("exactly one")),
        runTest("Constraint: No Valid Keys", { foo: "bar" }, 400, (b) => !b.is_success),

        // 6. AI (Mock check, since key might be missing, we expect either success or handled error)
        runTest("AI Check", { AI: "Hi" }, 200, (b) => b.is_success)
    ];

    const health = await runHealthCheck();
    console.log(`[${health.passed ? 'PASS' : 'FAIL'}] ${health.name}`);

    for (const t of tests) {
        const res = await t;
        console.log(`[${res.passed ? 'PASS' : 'FAIL'}] ${res.name}`);
        if (!res.passed) {
            console.log(`   Response: ${JSON.stringify(res.body)}`);
        }
    }
};

main();
