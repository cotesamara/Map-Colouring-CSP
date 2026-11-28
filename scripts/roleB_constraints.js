// Afeefa: Colour checker code
// Rule: regions that share a border can't be the same colour

function isValid(region, colour, assignment, adjacency) {// Checks if a region can be given this colour
  const neighbours = adjacency[region] || [];
  for (const neighbour of neighbours) {
    if (assignment[neighbour] === colour) {
      return false;
    }
  }
  return true;
}

function findConflicts(assignment, adjacency) { // Finds any neighbours that ended up with the same colour
  const conflicts = [];
  for (const region of Object.keys(assignment)) {
    for (const neighbour of adjacency[region] || []) {
      if (region < neighbour && assignment[neighbour] === assignment[region]) {// only check each pair once (so we don't get WA-NT and NT-WA)
        conflicts.push(`${region} and ${neighbour} are both ${assignment[region]}`);
      }
    }
  }
  return conflicts;
}

function validateMap(map) {// makes sure the map is set up properly before we try to solve it
  const errors = [];
  if (!Array.isArray(map.regions) || !map.adjacency || !Array.isArray(map.colours)) {
    errors.push('Map needs regions, adjacency and colours');
    return errors;
  }
  for (const region of map.regions) {
    for (const neighbour of map.adjacency[region] || []) {
      if (!map.regions.includes(neighbour)) {
        errors.push(`${neighbour} is not in the regions list`);
      } else if (!(map.adjacency[neighbour] || []).includes(region)) {
        errors.push(`${region}-${neighbour} is only listed one way`);
      }
    }
  }
  return errors;
}

module.exports = { isValid, findConflicts, validateMap };