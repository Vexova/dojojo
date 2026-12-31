// Read and save small lists in this browser.
function loadList(name) {
  try {
    const list = JSON.parse(localStorage.getItem(`dojojo.${name}`));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveList(name, list) {
  try {
    localStorage.setItem(`dojojo.${name}`, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function markPassed(lessonId) {
  const passed = new Set(loadList("passed"));
  passed.add(lessonId);
  return saveList("passed", [...passed]);
}
