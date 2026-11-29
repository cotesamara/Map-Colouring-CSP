// Rabia: put your testing code here
// Role D - Logging and Evaluation

const results = [];

for (const item of $input.all()) {
    const data = item.json;
    const map = data.map;
    const assignment = data.assignment || {};

    // Check if the final colouring is valid
    let valid = null;

    if (map.regions && map.adjacency && map.colours) {
        valid = map.regions.every(region =>
            map.colours.includes(assignment[region]) &&
            map.adjacency[region].every(neighbour =>
                assignment[region] !== assignment[neighbour]
            )
        );
    }

    // Record the results of the solver
    const log = {
        map: map.name,
        timestamp: new Date().toISOString(),
        status: data.status,
        success: data.status === "solved" && valid === true,
        validColouring: valid,
        //steps: data.steps,
        //backtracks: data.backtracks,
        // Use cumulative metrics when retries are involved
        steps: data.totalSteps ?? data.steps,
        backtracks: data.totalBacktracks ?? data.backtracks,
        retries: data.retries,
        llmCalls: data.llmCalls,
        llmUsed: data.llmCalls > 0,
        assignment: assignment
    };

    results.push({ json: log });
}

return results;