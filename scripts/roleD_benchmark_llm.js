const fs = require('fs');
const path = require('path');
const { buildPrompt, parseReply } = require('./roleC_llm');

// Load Bryson's solver
const solverCode = fs.readFileSync(
    path.join(__dirname, 'roleA_search.js'), 'utf8'
);

const solverModule = { exports: {} };
new Function('module', solverCode.split('// n8n Code node')[0])(solverModule);

const { solve } = solverModule.exports;

// Load the same 75 test cases
const testCases = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../logs/test_cases.json'), 'utf8'
));

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = 'gemini-3.5-flash-lite';

const results = [];
const examples = [];

function validate(map, assignment) {
    return map.regions.every(region =>
        map.colours.includes(assignment[region]) &&
        map.adjacency[region].every(neighbour =>
            assignment[region] !== assignment[neighbour]
        )
    );
}

// Request guidance from Gemini
async function getGuidance(prompt) {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': API_KEY
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0,
                    responseMimeType: 'application/json'
                }
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || 'Gemini request failed');
    }

    const reply = data.candidates?.[0]?.content?.parts
        ?.filter(part => !part.thought)
        .map(part => part.text || '')
        .join('');

    if (!reply) {
        throw new Error('Empty Gemini response');
    }

    return reply;
}

async function runBenchmark() {
    if (!API_KEY) {
        throw new Error('Gemini API key missing');
    }

    for (const test of testCases) {
        const map = JSON.parse(fs.readFileSync(
            path.join(__dirname, '../maps', test.map + '.json'),
            'utf8'
        ));

        // Initial search using the original conditions
        const initial = solve(map, test.options);

        let result = initial;
        let totalSteps = initial.steps;
        let totalBacktracks = initial.backtracks;
        let llmCalls = 0;
        let retries = 0;

        // Call Gemini only when the solver stalls
        if (initial.status === 'stalled') {
            console.log(`${test.id}: requesting Gemini guidance`);

            const prompt = buildPrompt({
                map,
                conflicts: initial.conflicts
            });

            const reply = await getGuidance(prompt);
            llmCalls++;

            const parsed = parseReply(reply, map, test.options);

            if (!parsed.options.guidance.regionOrder ||
                !parsed.options.guidance.colourOrder) {
                throw new Error(`Invalid Gemini guidance for ${test.id}`);
            }

            // Retry using Gemini's suggested ordering
            result = solve(map, parsed.options);
            retries++;

            totalSteps += result.steps;
            totalBacktracks += result.backtracks;

            examples.push({
                testId: test.id,
                map: test.map,
                model: MODEL,
                initialStatus: initial.status,
                initialSteps: initial.steps,
                initialBacktracks: initial.backtracks,
                initialRegionOrder: test.options.guidance.regionOrder,
                conflicts: initial.conflicts.slice(-10),
                geminiReply: reply,
                guidance: parsed.options.guidance,
                retryStatus: result.status,
                retrySteps: result.steps,
                retryBacktracks: result.backtracks,
                validColouring: validate(map, result.assignment),
                totalSteps,
                totalBacktracks
            });
        }

        const valid = validate(map, result.assignment);

        results.push({
            testId: test.id,
            map: test.map,
            trial: test.trial,
            timestamp: new Date().toISOString(),
            status: result.status,
            success: result.status === 'solved' && valid,
            validColouring: valid,
            steps: totalSteps,
            backtracks: totalBacktracks,
            initialSteps: initial.steps,
            retrySteps: retries ? result.steps : 0,
            retries,
            llmCalls,
            llmUsed: llmCalls > 0,
            assignment: result.assignment,
            initialRegionOrder: test.options.guidance.regionOrder,
            initialColourOrder: test.options.guidance.colourOrder
        });

        console.log(`${test.id}: ${result.status} | Steps: ${totalSteps}`);
    }

    fs.writeFileSync(
        path.join(__dirname, '../logs/results_with_llm.json'),
        JSON.stringify(results, null, 2)
    );

    fs.writeFileSync(
        path.join(__dirname, '../logs/llm_examples.json'),
        JSON.stringify(examples, null, 2)
    );

    console.log('\nTotal trials:', results.length);
    console.log('Successful:', results.filter(r => r.success).length);
    console.log('Stalled:', results.filter(r => r.status === 'stalled').length);
    console.log('LLM calls:', results.reduce((sum, r) => sum + r.llmCalls, 0));
    console.log('LLM benchmark results saved.');
}

runBenchmark().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});