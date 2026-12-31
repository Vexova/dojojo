// Make one HTML element with text and settings.
function make(tag, text = "", settings = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  Object.assign(element, settings);
  return element;
}

function speak(japanese) {
  const speech = new SpeechSynthesisUtterance(japanese);
  speech.lang = "ja-JP";
  speech.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}

// A known term is saved once, however Whisper happened to write it.
function phraseKey(phrase) {
  return phrase.term ? phrase.term.id : phrase.heard;
}

function savePhrase(phrase) {
  const others = loadList("phrases").filter((saved) => phraseKey(saved) !== phraseKey(phrase));
  return saveList("phrases", [phrase, ...others]);
}

function removePhrase(key) {
  return saveList("phrases", loadList("phrases").filter((saved) => phraseKey(saved) !== key));
}

function makeSaveButton(phrase) {
  const isSaved = loadList("phrases").some((saved) => phraseKey(saved) === phraseKey(phrase));
  const button = make("button", isSaved ? "Saved" : "Save", { type: "button", className: "quiet", disabled: isSaved });
  button.addEventListener("click", () => {
    const worked = savePhrase(phrase);
    button.textContent = worked ? "Saved" : "Could not save";
    button.disabled = worked;
  });
  return button;
}
