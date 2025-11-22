// Speed test for npm registry endpoints
// Test package: react (popular package for consistent results)

const testPackage = 'react';
const iterations = 5;

const endpoints = [
    {
        name: 'NPM Registry (Official)',
        url: `https://registry.npmjs.org/${testPackage}`,
        color: '\x1b[32m' // Green
    },
    {
        name: 'npmmirror (China Mirror 1)',
        url: `https://registry-direct.npmmirror.com/${testPackage}/latest`,
        color: '\x1b[33m' // Yellow
    },
    {
        name: 'cnpmjs (China Mirror 2)',
        url: `https://r.cnpmjs.org/${testPackage}`,
        color: '\x1b[36m' // Cyan
    }
];

async function testEndpoint(endpoint) {
    const times = [];

    console.log(`\n${endpoint.color}Testing ${endpoint.name}...\x1b[0m`);

    for (let i = 0; i < iterations; i++) {
        const start = performance.now();
        try {
            const response = await fetch(endpoint.url);
            if (!response.ok) {
                console.log(`  ❌ Iteration ${i + 1}: Failed (${response.status})`);
                continue;
            }
            await response.json(); // Parse to ensure complete download
            const end = performance.now();
            const time = end - start;
            times.push(time);
            console.log(`  ✓ Iteration ${i + 1}: ${time.toFixed(2)}ms`);
        } catch (error) {
            console.log(`  ❌ Iteration ${i + 1}: Error - ${error.message}`);
        }

        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    if (times.length === 0) {
        return { endpoint: endpoint.name, avg: Infinity, min: Infinity, max: Infinity, success: 0 };
    }

    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);

    return {
        endpoint: endpoint.name,
        avg: avg,
        min: min,
        max: max,
        success: times.length
    };
}

async function runSpeedTest() {
    console.log('\x1b[1m\x1b[35m');
    console.log('═══════════════════════════════════════════════════════');
    console.log('  NPM Registry Endpoints Speed Test');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`\x1b[0m  Package: ${testPackage}`);
    console.log(`  Iterations: ${iterations}`);
    console.log('═══════════════════════════════════════════════════════\n');

    const results = [];

    for (const endpoint of endpoints) {
        const result = await testEndpoint(endpoint);
        results.push(result);
    }

    // Sort by average time
    results.sort((a, b) => a.avg - b.avg);

    console.log('\n\x1b[1m\x1b[35m═══════════════════════════════════════════════════════');
    console.log('  RESULTS (Ranked by Speed)');
    console.log('═══════════════════════════════════════════════════════\x1b[0m\n');

    results.forEach((result, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
        const color = index === 0 ? '\x1b[32m' : index === 1 ? '\x1b[33m' : '\x1b[36m';

        console.log(`${medal} ${color}#${index + 1}: ${result.endpoint}\x1b[0m`);
        console.log(`   Average: ${result.avg.toFixed(2)}ms`);
        console.log(`   Min: ${result.min.toFixed(2)}ms`);
        console.log(`   Max: ${result.max.toFixed(2)}ms`);
        console.log(`   Success: ${result.success}/${iterations}`);
        console.log('');
    });

    console.log('\x1b[1m\x1b[35m═══════════════════════════════════════════════════════');
    console.log('  RECOMMENDED FALLBACK ORDER');
    console.log('═══════════════════════════════════════════════════════\x1b[0m\n');

    results.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.endpoint}`);
    });

    console.log('\n\x1b[35m═══════════════════════════════════════════════════════\x1b[0m\n');
}

runSpeedTest().catch(console.error);
