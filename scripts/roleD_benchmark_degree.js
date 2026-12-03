const fs = require('fs');
const path = require('path');

// Load existing backtracking solver
const solverCode = fs.readFileSync(
    path.join(__dirname, 'roleA_search.js'), 'utf8'
);

const solverModule = { exports: {} };

new Function('module',
    solverCode.split('// n8n Code node')[0]
)(solverModule);

const { solve } = solverModule.exports;

// Load the same 75 test cases
const testCases = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../logs/test_cases.json'), 'utf8'
));

const results = [];

for (const test of testCases) {
    const map = JSON.parse(fs.readFileSync(
        path.join(__dirname, '../maps', test.map + '.json'),
        'utf8'
    ));

    const initial = solve(map, test.options);

    let result = initial;
    let retries = 0;
    let totalSteps = initial.steps;
    let totalBacktracks = initial.backtracks;

    // Retry using degree heuristic instead of Gemini
    if (initial.status === 'stalled') {

        const regionOrder = [...test.options.guidance.regionOrder]
            .sort((a, b) =>
                map.adjacency[b].length -
                map.adjacency[a].length
            );

        result = solve(map, {
            ...test.options,
            guidance: {
                regionOrder,
                colourOrder: test.options.guidance.colourOrder
            }
        });

        retries = 1;
        totalSteps += result.steps;
        totalBacktracks += result.backtracks;
    }

    // Validate final colouring
    const valid = map.regions.every(region =>
        map.colours.includes(result.assignment[region]) &&
        map.adjacency[region].every(neighbour =>
            result.assignment[region] !==
            result.assignment[neighbour]
        )
    );

    results.push({
        testId: test.id,
        map: test.map,
        status: result.status,
        success: result.status === 'solved' && valid,
        validColouring: valid,
        steps: totalSteps,
        backtracks: totalBacktracks,
        initialSteps: initial.steps,
        retrySteps: retries ? result.steps : 0,
        retries,
        llmCalls: 0,
        llmUsed: false,
        assignment: result.assignment
    });
}

// Save results separately
fs.writeFileSync(
    path.join(__dirname, '../logs/results_degree.json'),
    JSON.stringify(results, null, 2)
);

// Display evaluation results
const summary = [];

for (const map of ['australia', 'canada', 'hard_random']) {
    const runs = results.filter(r => r.map === map);
    const solved = runs.filter(r => r.success).length;

    summary.push({
        map,
        trials: runs.length,
        solved,
        stalled: runs.filter(r => r.status === 'stalled').length,
        successRate: (solved / runs.length * 100).toFixed(2) + '%',
        avgSteps: (runs.reduce((s, r) => s + r.steps, 0)
            / runs.length).toFixed(2),
        avgBacktracks: (runs.reduce((s, r) => s + r.backtracks, 0)
            / runs.length).toFixed(2),
        retries: runs.reduce((s, r) => s + r.retries, 0),
        llmCalls: 0
    });
}

console.table(summary);
console.log('Degree heuristic results saved.');