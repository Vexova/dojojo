const ROUND_LENGTH = 10;
const drill = document.getElementById("drill");
const hearButton = document.getElementById("hear");
const readButton = document.getElementById("read");

let terms = [];
let mode = "hear";
let round = [];
let position = 0;
let missed = [];

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Words in the "misses" list get extra chances to be picked.
function pickRound() {
  const misses = loadList("misses");
  const pool = [...terms];
  const picked = [];
  while (picked.length < ROUND_LENGTH && pool.length > 0) {
    const weights = pool.map((term) => 1 + 3 * misses.filter((id) => id === term.id).length);
    let target = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
    let index = weights.findIndex((weight) => (target -= weight) < 0);
    if (index === -1) {
      index = pool.length - 1;
    }
    picked.push(...pool.splice(index, 1));
  }
  return picked;
}

// A miss is added to the list. A correct answer takes one away.
function recordAnswer(term, correct) {
  const misses = loadList("misses");
  if (!correct) {
    misses.push(term.id);
  } else if (misses.includes(term.id)) {
    misses.splice(misses.indexOf(term.id), 1);
  }
  saveList("misses", misses);
}

// Wrong choices come from the same kind of word first, so they are not too easy.
function pickChoices(term) {
  const others = shuffle(terms.filter((item) => item.id !== term.id));
  const similar = others.filter((item) => item.context === term.context);
  const different = others.filter((item) => item.context !== term.context);
  return shuffle([term, ...[...similar, ...different].slice(0, 3)]);
}

function showQuestion() {
  const term = round[position];
  const prompt = make("div", "", { className: "prompt" });
  const word = make("span", term.japanese, { className: "japanese", lang: "ja" });
  const listen = make("button", "Hear it again", { className: "quiet" });
  listen.addEventListener("click", () => speak(term.reading));
  prompt.append(mode === "hear" ? listen : word);

  const choices = make("div", "", { className: "choices" });
  const next = make("div", "", { className: "next" });
  next.setAttribute("role", "status");
  for (const choice of pickChoices(term)) {
    const button = make("button", choice.english);
    button.dataset.id = choice.id;
    button.addEventListener("click", () => answer(term, button, choices, next, prompt, word));
    choices.append(button);
  }
  drill.replaceChildren(make("p", `Question ${position + 1} of ${round.length}`), prompt, choices, next);
  if (mode === "hear") {
    speak(term.reading);
  }
}

function answer(term, chosen, choices, next, prompt, word) {
  const correct = chosen.dataset.id === term.id;
  recordAnswer(term, correct);
  if (!correct) {
    missed.push(term);
    chosen.classList.add("missed");
  }
  for (const button of choices.children) {
    button.disabled = true;
    if (button.dataset.id === term.id) {
      button.classList.add("right");
    }
  }
  prompt.replaceChildren(word);
  const button = make("button", position + 1 < round.length ? "Next question" : "See my score");
  button.addEventListener("click", () => {
    position += 1;
    position < round.length ? showQuestion() : showScore();
  });
  next.replaceChildren(make("p", `${correct ? "Correct" : "Not quite"}: ${term.romaji} = ${term.english}`), button);
  button.focus();
}

function showScore() {
  const parts = [make("h2", `You got ${round.length - missed.length} of ${round.length}`)];
  if (missed.length > 0) {
    parts.push(make("p", "These will come up more often next time:"));
    const list = make("ul");
    list.append(...missed.map((term) => make("li", `${term.romaji} = ${term.english}`)));
    parts.push(list);
  }
  const again = make("button", "Practice again");
  again.addEventListener("click", () => startRound(mode));
  drill.replaceChildren(...parts, again);
  again.focus();
}

async function startRound(newMode) {
  mode = newMode;
  hearButton.classList.toggle("quiet", mode !== "hear");
  readButton.classList.toggle("quiet", mode !== "read");
  drill.className = "drill";
  try {
    terms = (await callAPI("/phrases")).terms;
  } catch {
    drill.replaceChildren(make("p", "The words could not load. Refresh the page to try again."));
    return;
  }
  round = pickRound();
  position = 0;
  missed = [];
  showQuestion();
}

hearButton.addEventListener("click", () => startRound("hear"));
readButton.addEventListener("click", () => startRound("read"));
