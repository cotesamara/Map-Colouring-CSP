const fs = require('fs');
const path = require('path');

// Load the search solver without the n8n section
const solverCode = fs.readFileSync(
    path.join(__dirname, 'roleA_search.js'), 'utf8'
);

const solverModule = { exports: {} };
const code = solverCode.split('// n8n Code node')[0];

new Function('module', code)(solverModule);

const { solve } = solverModule.exports;

// Maps and benchmark settings
const maps = ['australia', 'canada', 'hard_random'];
const trials = 25;
const stepLimit = 1000;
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

// Run 25 tests for each map
for (const name of maps) {
    const map = JSON.parse(fs.readFileSync(
        path.join(__dirname, '../maps', name + '.json'),
        'utf8'
    ));

    for (let trial = 1; trial <= trials; trial++) {
        const result = solve(map, {
            stepLimit: stepLimit,
            randomize: true
        });

        const valid = validate(map, result.assignment);

        results.push({
            map: name,
            trial: trial,
            timestamp: new Date().toISOString(),
            status: result.status,
            success: result.status === 'solved' && valid,
            validColouring: valid,
            steps: result.steps,
            backtracks: result.backtracks,
            retries: result.retries,
            llmCalls: result.llmCalls,
            llmUsed: false,
            assignment: result.assignment
        });
    }

    console.log(name + ': completed 25 trials');
}

// Save the benchmark results
fs.writeFileSync(
    path.join(__dirname, '../logs/results_no_llm.json'),
    JSON.stringify(results, null, 2)
);

console.log('Total runs: ' + results.length);
console.log('Results saved to results_no_llm.json');