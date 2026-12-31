const list = document.getElementById("phrases");

function makeNote(phrase) {
  const label = make("label", "What your instructor said it means ", { className: "meaning" });
  const input = make("input", "", { type: "text", value: phrase.note, maxLength: 100 });
  input.addEventListener("change", () => {
    const phrases = loadList("phrases");
    const saved = phrases.find((item) => phraseKey(item) === phraseKey(phrase));
    if (saved) {
      saved.note = input.value.trim();
      saveList("phrases", phrases);
    }
  });
  label.append(input);
  return label;
}

function makePhrase(phrase) {
  const { term, heard, status, context } = phrase;
  const row = make("div", "", { className: "term" });
  const name = term ? term.romaji : heard;

  const play = make("button", "Play", { className: "quiet" });
  play.setAttribute("aria-label", `Play ${name}`);
  play.addEventListener("click", () => speak(term ? term.reading : heard));

  const remove = make("button", "Remove", { className: "quiet" });
  remove.setAttribute("aria-label", `Remove ${name}`);
  remove.addEventListener("click", () => {
    removePhrase(phraseKey(phrase));
    showPhrases();
  });

  const actions = make("div", "", { className: "actions" });
  actions.append(play, remove);
  row.append(
    make("span", term ? term.japanese : heard, { className: "japanese", lang: "ja" }),
    term ? make("span", `${term.romaji} = ${term.english}`, { className: "meaning" }) : makeNote(phrase),
    actions,
  );
  if (status === "possible") {
    row.append(make("span", "Possible match, so check with your instructor", { className: "meaning soft" }));
  }
  if (context) {
    row.append(make("span", context, { className: "meaning soft" }));
  }
  return row;
}

function showPhrases() {
  const phrases = loadList("phrases");
  if (phrases.length === 0) {
    list.replaceChildren(make("p", "Nothing saved yet. Click Save on a lesson term or a phrase you recorded in Listen."));
  } else {
    list.replaceChildren(...phrases.map(makePhrase));
  }
}

showPhrases();
