// The same rules as the Python backend, for when the site runs without one.
const MATCH_SCORE = 0.85;
const POSSIBLE_SCORE = 0.6;
const PASS_PERCENT = 75;
const STRETCH_MARKS = "ーぁぃぅぇぉ";

const CONTEXTS = {
  opening_closing: "Often used when class begins or ends",
  etiquette: "Used to show respect",
  training: "A command used while you train",
  counting: "Used to count repetitions",
  technique: "The name of a technique",
  kick: "Sounds like the name of a kick",
  punch: "Sounds like the name of a punch",
  block: "Sounds like the name of a block",
  stance: "Sounds like the name of a stance",
  bow: "Sounds like an instruction to bow",
};

const ENDINGS = {
  kick: ["蹴り", "げり", "けり", "geri", "keri"],
  punch: ["突き", "ずき", "づき", "つき", "zuki", "tsuki"],
  block: ["受け", "うけ", "uke"],
  stance: ["立ち", "だち", "たち", "dachi", "tachi"],
  bow: ["に礼", "にれい", "ni rei"],
};

function normalize(text) {
  let result = "";
  for (let char of text.normalize("NFKC").toLowerCase()) {
    if (char >= "ァ" && char <= "ヶ") {
      char = String.fromCharCode(char.charCodeAt(0) - 0x60); // katakana to hiragana
    }
    if (/[\p{L}\p{N}]/u.test(char) && !STRETCH_MARKS.includes(char)) {
      result += char;
    }
  }
  return result;
}

function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current.push(Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      ));
    }
    previous = current;
  }
  return previous[b.length];
}

function similarity(a, b) {
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 0 : 1 - editDistance(a, b) / longest;
}

function termScore(text, term) {
  const spellings = [term.japanese, term.reading, term.romaji, ...term.variants];
  return Math.max(...spellings.map((spelling) => similarity(text, normalize(spelling))));
}

function classify(cleaned, term) {
  if (term !== null) {
    return term.context;
  }
  const found = Object.entries(ENDINGS).find(([, endings]) =>
    endings.some((ending) => cleaned.endsWith(normalize(ending))));
  return found ? found[0] : null;
}

function analyze(text, terms) {
  const cleaned = normalize(text);
  const ranked = terms
    .map((term) => ({ term, score: termScore(cleaned, term) }))
    .sort((a, b) => b.score - a.score);
  const { score } = ranked[0];
  const status = score >= MATCH_SCORE ? "match" : score >= POSSIBLE_SCORE ? "possible" : "unknown";
  const term = status === "unknown" ? null : ranked[0].term;
  return { heard: text, status, score, term, context: CONTEXTS[classify(cleaned, term)] ?? null };
}

function grade(questions, answers) {
  const results = questions.map((question) => ({
    id: question.id,
    correct: answers[question.id] === question.answer,
    correct_option: question.options[question.answer],
  }));
  const score = results.filter((result) => result.correct).length;
  const percent = Math.round((100 * score) / questions.length);
  return { score, total: questions.length, percent, passed: percent >= PASS_PERCENT, results };
}

async function loadData(name) {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) {
    throw new Error(`Could not load ${name}`);
  }
  return response.json();
}

async function findQuestions(lessonId) {
  const { quizzes } = await loadData("quizzes");
  const quiz = quizzes.find((item) => item.lesson_id === lessonId);
  if (!quiz) {
    throw new Error("Quiz not found");
  }
  return quiz.questions;
}

async function answerLocally(path, body) {
  if (path === "/courses") {
    return loadData("courses");
  }
  if (path === "/phrases") {
    return loadData("terms");
  }
  if (path === "/phrases/analyze") {
    return analyze(body.text, (await loadData("terms")).terms);
  }
  if (path === "/quiz/submit") {
    return grade(await findQuestions(body.lesson_id), body.answers);
  }
  const [, kind, id] = path.split("/").map(decodeURIComponent);
  if (kind === "quiz") {
    const questions = await findQuestions(id);
    return { lesson_id: id, questions: questions.map(({ answer, ...rest }) => rest) };
  }
  const { courses } = await loadData("courses");
  const lesson = courses.flatMap((c) => c.modules).flatMap((m) => m.lessons).find((l) => l.id === id);
  if (!lesson) {
    throw new Error("Lesson not found");
  }
  const { terms } = await loadData("terms");
  return { ...lesson, terms: lesson.term_ids.map((termId) => terms.find((t) => t.id === termId)) };
}

// Every page calls this. It uses the Python API when there is one.
async function callAPI(path, body) {
  if (API_URL === null) {
    return answerLocally(path, body);
  }
  const settings = body === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  const response = await fetch(`${API_URL}${path}`, settings);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "The request was not valid");
  }
  return data;
}
