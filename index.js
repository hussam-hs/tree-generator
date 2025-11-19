function generateTree(levels, outputPath) {
    const fs = require("fs");

    let result = [];

    result.push("W");
    result.push("*");

    for (let i = 0; i < levels; i++) {
        let line = "";

        if (i % 2 === 0) {
            line += "@";
        }

        const starsCount = 5 + i * 4;
        for (let j = 0; j < starsCount; j++) {
            line += "*";
            if (j < starsCount - 1) {
                line += " ";
            }
        }

        if (i % 2 === 1) {
            line += "@";
        }

        result.push(line);
    }

    result.push("TTTTT");
    result.push("TTTTT");

    const maxLength = Math.max(...result.map((line) => line.length));
    const centeredResult = result.map((line, i) => {
        let padding = Math.floor((maxLength - line.length) / 2);

        if (i % 2 === 0 && i > 1 && i < result.length - 2 && padding > 0) {
            padding--;
        }
        padding = Math.max(0, padding);
        return " ".repeat(padding) + line;
    });

    const output = centeredResult.join("\n");
    fs.writeFileSync(outputPath, output);
}

const args = process.argv.slice(2);
if (args.length !== 2) {
    console.error("Usage: node index.js <levels> <outputPath>");
    process.exit(1);
}

const levels = parseInt(args[0], 10);
const outputPath = args[1];

if (isNaN(levels) || levels < 0) {
    console.error("Levels must be a non-negative integer");
    process.exit(1);
}

generateTree(levels, outputPath);
