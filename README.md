
# Adaptive Map-Colouring CSP Solver with LLM-Aided Fallback

**Course:** CP468 – Artificial Intelligence  
**University:** Wilfrid Laurier University  
**Group:** 4  
**Term:** Fall 2026

## Project Overview

This repository contains our CP468 Artificial Intelligence group
project. The goal of this project is to develop a robust, adaptive
Constraint Satisfaction Problem (CSP) solver for map colouring
using n8n workflows, JavaScript, and Google Gemini as an
LLM-assisted fallback when backtracking stalls.

## Project Objectives

- Model CSPs visually in n8n and enforce adjacency constraints.
- Implement recursive backtracking to solve map colouring problems.
- Integrate randomized search strategies to improve robustness.
- Use Google Gemini to guide search when conflicts arise.
- Develop a modular workflow with logging and evaluation.
- Compare baseline backtracking, LLM-assisted backtracking,
  and degree heuristic approaches across benchmark maps.
- Evaluate system performance through success rates,
  search steps, backtracks, and recovery from stalled searches.

## Prerequisites

- Node.js (tested with v22.17.0)
- npm
- n8n
- Git
- Google Gemini API key

## 1. Setup Instructions

Clone the repository:

```bash
git clone https://github.com/cotesamara/Map-Colouring-CSP.git
cd Map-Colouring-CSP
```

Start n8n locally:

```bash
npx n8n
```

Open n8n in your browser:

http://localhost:5678

## 2. Gemini API Setup

Create a Gemini API key through Google AI Studio:

https://aistudio.google.com/apikey

Set the API key as an environment variable:

```bash
export GEMINI_API_KEY="YOUR_API_KEY"
```

Do not commit your API key to GitHub.

The LLM benchmark uses Gemini 3.5 Flash Lite.

## 3. Running the n8n Workflow

1. Open n8n in your browser.
2. Import `workflows/group4_TP_workflow.json`.
3. Configure the Gemini API authentication in the workflow.
4. Provide one of the benchmark maps from the `maps/` folder.
5. Execute the workflow.
6. Review the solver output and logged results.

## 4. Benchmark Maps

| Map | Regions |
|---|---:|
| Australia | 7 |
| Canada | 13 |
| Hard Random | 16 |

Each map uses three colours: red, green and blue.

## 5. Running the Benchmark Experiments

Run the following commands from the project directory.

### Generate Test Cases

```bash
node scripts/roleD_test_cases.js
```

This creates 75 test cases with randomized initial region
and colour ordering. Existing test cases are preserved.

### Baseline Backtracking

```bash
node scripts/roleD_benchmark.js
```

Output: `logs/results_no_llm_fixed.json`

### LLM-Assisted Backtracking

Make sure the Gemini API key is configured before running:

```bash
node scripts/roleD_benchmark_llm.js
```

Outputs:
- `logs/results_with_llm.json`
- `logs/llm_examples.json`

### Degree Heuristic

```bash
node scripts/roleD_benchmark_degree.js
```

Output: `logs/results_degree.json`

### Evaluation Summary

```bash
node scripts/roleD_evaluation.js
```

This generates a comparison of the baseline and LLM-assisted
methods and saves the results in `logs/evaluation_summary.json`.

The degree heuristic benchmark prints its own summary.

## 6. Execution Results

We conducted 25 trials per map for each method, resulting
in 225 total trials.

| Map | Baseline | LLM-assisted | Degree heuristic |
|---|---:|---:|---:|
| Australia | 100% | 100% | 100% |
| Canada | 92% | 100% | 100% |
| Hard Random | 84% | 100% | 100% |
| Overall | 92% | 100% | 100% |

Both guided methods recovered all six stalled searches.
The degree heuristic achieved the same success rate without
requiring any API calls.

## 7. Repository Structure

- `maps/` — Benchmark maps in JSON format
- `scripts/` — Search, constraints, LLM, logging and benchmark scripts
- `workflows/` — n8n workflow files
- `logs/` — Benchmark results and evaluation summaries

## 8. AI Acknowledgement

Google Gemini 3.5 Flash Lite was used as an LLM fallback
to suggest new region and colour orderings when backtracking
stalled. Gemini was also used to assist with code development, debugging, benchmark testing, and documentation.
## 9. Contributors

- Afeefa Malik — CSP encoding and constraint checking
- Bryson — Backtracking search and system architecture
- Samara Cote — LLM integration and query design
- Rabia Durrani — Logging, benchmark testing and evaluation
