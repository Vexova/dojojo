const LABELS = {
  match: "Match",
  possible: "Possible match, so check with your instructor",
  unknown: "Unknown phrase. Ask your instructor what it means.",
};

async function showMeaning(text) {
  const response = await fetch(`${API_URL}/phrases/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    throw new Error("Could not analyze the phrase");
  }
  const { status, term, context } = await response.json();
  document.getElementById("certainty").textContent = LABELS[status];
  document.getElementById("context").textContent = context ?? "";
  document.getElementById("meaning").textContent =
    term === null ? "" : `${term.romaji} = ${term.english}`;
  document.getElementById("save").replaceChildren(
    makeSaveButton({ heard: text, status, term, context, note: "" }),
  );
}

function clearMeaning() {
  for (const id of ["certainty", "context", "meaning", "save"]) {
    document.getElementById(id).replaceChildren();
  }
}
