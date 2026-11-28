// Samara: put your Gemini code here
/*note for team: In line 31 odd roleC_llm.json we need to replace the placeholder api key 
with real api key because githun doesnt let you push apis keys */
// Create a prompt from the stuck solver state and cleans Gemini's reply so it can understand

function buildPrompt(data) {
  const map = data.map;
  const recentConflicts = (data.conflicts || []).slice(-10);

  return `You are helping a map-colouring CSP solver that got stuck (stalled).
Suggest a better ordering of regions and colours so backtracking finishes faster.

Map regions (must include ALL of them once): ${JSON.stringify(map.regions)}
Adjacency (neighbours): ${JSON.stringify(map.adjacency)}
Available colours (must include ALL of them once): ${JSON.stringify(map.colours)}
Recent conflicts where it got stuck: ${JSON.stringify(recentConflicts)}

Note: Put regions with the most neighbours (highest degree) first.

Reply ONLY with valid JSON in this exact format, no markdown or extra text:
{
  "regionOrder": ["region1", "region2"],
  "colourOrder": ["colour1", "colour2"]
}`;
}

function parseReply(rawText, map, oldOptions = {}) {
  // Strip ```json markdown fences if Gemini added them
  const cleaned = (rawText || '{}')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  let parsed = {};
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    parsed = {};
  }

  // Validate that Gemini included every region and colour once
  const validRegions =
    Array.isArray(parsed.regionOrder) &&
    parsed.regionOrder.length === map.regions.length &&
    new Set(parsed.regionOrder).size === map.regions.length &&
    parsed.regionOrder.every(r => map.regions.includes(r));

  const validColours =
    Array.isArray(parsed.colourOrder) &&
    parsed.colourOrder.length === map.colours.length &&
    new Set(parsed.colourOrder).size === map.colours.length &&
    parsed.colourOrder.every(c => map.colours.includes(c));

  const guidance = {};
  if (validRegions) guidance.regionOrder = parsed.regionOrder;
  if (validColours) guidance.colourOrder = parsed.colourOrder;

  return {
    map,
    options: {
      ...oldOptions,
      guidance,
      retries: (oldOptions.retries || 0) + 1,
      llmCalls: (oldOptions.llmCalls || 0) + 1
    }
  };
}

module.exports = { buildPrompt, parseReply };
