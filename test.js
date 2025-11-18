const fs = require('fs');
const {
    spawnSync
} = require('child_process');


function runTest(levels, expectedPattern, description) {
    const testFile = `test_${Date.now()}.txt`;

    try {

        const result = spawnSync('node', ['index.js', levels.toString(), testFile], {
            stdio: 'pipe',
            env: {
                ...process.env,
                NODE_OPTIONS: ''
            }
        });

        if (result.status !== 0) {
            console.error(`Script execution error: ${result.stderr.toString()}`);
            return false;
        }

        const content = fs.readFileSync(testFile, 'utf8');
        const lines = content.split('\n').map(line => line.trimEnd()).filter(line => line.length > 0);


        if (!expectedPattern(lines, levels)) {
            console.error(`Test failed: ${description}`);
            console.log('Generated content:');
            console.log(content);
            return false;
        }

        console.log(`Test passed: ${description}`);
        return true;

    } catch (error) {
        console.error(`Test error: ${error.message}`);
        return false;

    } finally {

        if (fs.existsSync(testFile)) {
            fs.unlinkSync(testFile);
        }
    }
}


function runTests() {
    console.log('Running acceptance tests...\n');

    let passed = 0;
    let total = 0;


    total++;
    if (runTest(4, (lines, levels) => {
            return lines[0] === 'W' &&
                lines[1] === '*' &&
                lines[lines.length - 2] === 'TTTTT' &&
                lines[lines.length - 1] === 'TTTTT' &&
                lines.length >= 2 + levels + 2;
        }, 'Basic structure for 4 levels')) passed++;


    total++;
    if (runTest(3, (lines, levels) => {
            return lines.length >= 2 + levels + 2;
        }, 'Line count for 3 levels')) passed++;


    total++;
    if (runTest(3, (lines, levels) => {
            const starLines = lines.slice(2, -2);
            const lengths = starLines.map(line => line.replace(/\s/g, '').length);
            for (let i = 1; i < lengths.length; i++) {
                if (lengths[i] <= lengths[i - 1]) return false;
            }
            return true;
        }, 'Incremental level width')) passed++;


    console.log(`\nResults: ${passed}/${total} tests passed`);

    if (passed === total) {
        console.log('All tests passed successfully!');
        process.exit(0);
    } else {
        console.log('Some tests failed');
        process.exit(1);
    }
}


runTests();
