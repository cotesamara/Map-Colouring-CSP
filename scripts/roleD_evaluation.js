const fs = require('fs');
const path = require('path');

const maps = ['australia', 'canada', 'hard_random'];

// Load results from the logs folder
function loadResults(filename) {
    const file = path.join(__dirname, '../logs', filename);

    if (!fs.existsSync(file)) {
        return [];
    }

    const content = fs.readFileSync(file, 'utf8').trim();

    if (!content) {
        return [];
    }

    const data = JSON.parse(content);
    return Array.isArray(data) ? data : [];
}

// Calculate evaluation metrics for each map
function evaluate(results, method) {
    const summary = [];

    for (const map of maps) {
        const runs = results.filter(r => r.map === map);

        if (runs.length === 0) {
            continue;
        }

        const total = runs.length;
        const solved = runs.filter(r => r.success === true).length;
        const stalled = runs.filter(r => r.status === 'stalled').length;

        summary.push({
            map: map,
            method: method,
            trials: total,
            solved: solved,
            stalled: stalled,
            successRate: (solved / total * 100).toFixed(2) + '%',
            stallRate: (stalled / total * 100).toFixed(2) + '%',
            avgSteps: (runs.reduce((s, r) => s + r.steps, 0) / total).toFixed(2),
            avgBacktracks: (runs.reduce((s, r) => s + r.backtracks, 0) / total).toFixed(2),
            avgRetries: (runs.reduce((s, r) => s + r.retries, 0) / total).toFixed(2),
            llmCalls: runs.reduce((s, r) => s + r.llmCalls, 0)
        });
    }

    return summary;
}

// Load both sets of results
//const baseline = loadResults('results_no_llm.json');
const baseline = loadResults('results_no_llm_fixed.json');
const withLLM = loadResults('results_with_llm.json');

// Evaluate both methods
const baselineSummary = evaluate(baseline, 'Without LLM');
const llmSummary = evaluate(withLLM, 'With LLM');

const comparison = [...baselineSummary, ...llmSummary];

// Display results
console.log('\nBenchmark Evaluation Results');
console.table(comparison);

if (withLLM.length === 0) {
    console.log('LLM benchmark results are still pending.');
}

// Save the evaluation summary
fs.writeFileSync(
    path.join(__dirname, '../logs/evaluation_summary.json'),
    JSON.stringify(comparison, null, 2)
);

console.log('Evaluation summary saved.');