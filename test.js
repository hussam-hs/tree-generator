const fs = require('fs');
const { spawnSync } = require('child_process');

function generateExpected(levels) {
    const lines = [];
    lines.push("W");
    lines.push("*");

    for (let i = 0; i < levels; i++) {
        let line = "";
        if (i % 2 === 0) line += "@";

        const starsCount = 5 + i * 4;

        for (let j = 0; j < starsCount; j++) {
            line += "*";
            if (j < starsCount - 1) {
                line += " ";
            }
        }

        if (i % 2 === 1) line += "@";

        lines.push(line);
    }

    lines.push("TTTTT");
    lines.push("TTTTT");
    return lines;
}


function normalize(line) {
    return line.replace(/\s+/g, '');
}

function runTest(levels, description) {
    const testFile = `test_${Date.now()}.txt`;

    const result = spawnSync('node', ['index.js', levels.toString(), testFile], {
        stdio: 'pipe',
        env: { ...process.env, NODE_OPTIONS: '' }
    });

    if (result.status !== 0) {
        console.error(`Script execution error:\n${result.stderr.toString()}`);
        return false;
    }

    const content = fs.readFileSync(testFile, 'utf8');
    const obtained = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const expected = generateExpected(levels);

    let passed = true;
    let errorMessage = '';

    if (obtained.length !== expected.length) {
        passed = false;
        errorMessage = `Line count mismatch: expected ${expected.length}, got ${obtained.length}`;
    } else {
        for (let i = 0; i < expected.length; i++) {
            const normExpected = normalize(expected[i]);
            const normObtained = normalize(obtained[i]);
            if (normObtained !== normExpected) {
                passed = false;
                errorMessage = `Line ${i + 1} mismatch:\nExpected: "${normExpected}"\nGot:      "${normObtained}"`;
                break;
            }
        }
    }

    if (passed) console.log(`Test passed: ${description}`);
    else {
        console.error(`Test failed: ${description}`);
        console.error(errorMessage);
    }

    if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
    return passed;
}

function runTests() {
    console.log("Running acceptance tests...\n");

    const testCases = [
        { levels: 3, description: 'Basic structure for 3 levels' },
        { levels: 4, description: 'Basic structure for 4 levels' },
        { levels: 5, description: 'Basic structure for 5 levels' }
    ];

    let passed = 0;
    for (const test of testCases) if (runTest(test.levels, test.description)) passed++;

    console.log(`\nResults: ${passed}/${testCases.length} tests passed`);

    process.exit(passed === testCases.length ? 0 : 1);
}

runTests();


