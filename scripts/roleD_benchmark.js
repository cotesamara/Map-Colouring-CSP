const fs = require('fs');
const path = require('path');

// Load the solver without the n8n section
const solverCode = fs.readFileSync(
    path.join(__dirname, 'roleA_search.js'), 'utf8'
);

const solverModule = { exports: {} };
const code = solverCode.split('// n8n Code node')[0];

new Function('module', code)(solverModule);

const { solve } = solverModule.exports;

// Load the saved test cases
const testCases = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../logs/test_cases.json'),
    'utf8'
));

const results = [];

// Check if the colouring is valid
function validate(map, assignment) {
    return map.regions.every(region =>
        map.colours.includes(assignment[region]) &&
        map.adjacency[region].every(neighbour =>
            assignment[region] !== assignment[neighbour]
        )
    );
}

// Run the solver using the saved starting orders
for (const test of testCases) {
    const map = JSON.parse(fs.readFileSync(
        path.join(__dirname, '../maps', test.map + '.json'),
        'utf8'
    ));

    const result = solve(map, test.options);
    const valid = validate(map, result.assignment);

    results.push({
        testId: test.id,
        map: test.map,
        trial: test.trial,
        timestamp: new Date().toISOString(),
        status: result.status,
        success: result.status === 'solved' && valid,
        validColouring: valid,
        steps: result.steps,
        backtracks: result.backtracks,
        retries: result.retries,
        llmCalls: result.llmCalls,
        llmUsed: false,
        assignment: result.assignment,
        initialRegionOrder: test.options.guidance.regionOrder,
        initialColourOrder: test.options.guidance.colourOrder
    });
}

// Save the reproducible baseline results separately
fs.writeFileSync(
    path.join(__dirname, '../logs/results_no_llm_fixed.json'),
    JSON.stringify(results, null, 2)
);

console.log('Total runs: ' + results.length);
console.log('Fixed baseline results saved.');