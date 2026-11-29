const fs = require('fs');
const path = require('path');

const maps = ['australia', 'canada', 'hard_random'];
const trials = 25;
const testCases = [];

// Randomly shuffle the region and colour orders
function shuffle(values) {
    const result = [...values];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

// Generate test cases for each map
for (const name of maps) {
    const map = JSON.parse(fs.readFileSync(
        path.join(__dirname, '../maps', name + '.json'),
        'utf8'
    ));

    for (let trial = 1; trial <= trials; trial++) {
        testCases.push({
            id: name + '_' + trial,
            map: name,
            trial: trial,
            options: {
                stepLimit: 1000,
                randomize: false,
                guidance: {
                    regionOrder: shuffle(map.regions),
                    colourOrder: shuffle(map.colours)
                }
            }
        });
    }

    console.log(name + ': generated 25 test cases');
}

// Save the starting conditions for both methods
const output = path.join(__dirname, '../logs/test_cases.json');

if (fs.existsSync(output)) {
    console.log('Test cases already exist. Keeping existing file.');
} else {
    fs.writeFileSync(output, JSON.stringify(testCases, null, 2));
    console.log('Total test cases: ' + testCases.length);
    console.log('Test cases saved to test_cases.json');
}