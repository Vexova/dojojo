const page = document.getElementById("page");

// make, speak and makeSaveButton come from common.js

async function getJSON(path) {
  return callAPI(path);
}

// One random command at a time, with its meaning hidden at first.
function makeFloor(terms) {
  const commands = terms.filter((term) => ["training", "opening_closing"].includes(term.context));
  let term = commands.find((item) => item.id === "hajime") ?? commands[0];

  const word = make("div", "", { className: "japanese", lang: "ja" });
  const answer = make("p", "", { className: "answer" });
  answer.setAttribute("role", "status");
  const hear = make("button", "Hear it");
  const show = make("button", "Show meaning", { className: "quiet" });
  const another = make("button", "Another command", { className: "quiet" });

  function showCommand() {
    word.textContent = term.japanese;
    word.classList.toggle("long", term.japanese.length > 3);
    answer.textContent = "";
  }
  hear.addEventListener("click", () => speak(term.reading));
  show.addEventListener("click", () => {
    answer.textContent = `${term.romaji} = ${term.english}`;
  });
  another.addEventListener("click", () => {
    const others = commands.filter((item) => item !== term);
    term = others[Math.floor(Math.random() * others.length)];
    showCommand();
  });
  showCommand();

  const words = make("div");
  words.append(
    make("h1", "Know the command before your instructor calls it"),
    make("p", "Learn the Japanese you will hear in karate class, then look up the words you did not catch."),
  );
  const buttons = make("div", "", { className: "buttons" });
  buttons.append(hear, show, another);
  const call = make("div", "", { className: "call" });
  call.append(word, answer, buttons);
  const floor = make("section", "", { className: "floor" });
  floor.append(words, call);
  return floor;
}

// Draw a white belt with one black stripe for each lesson passed.
function makeBelt(done, total) {
  const stitches = [12, 20, 28, 36].map((y) =>
    `<path d="M0 ${y}H800" stroke="#c9d0c6" stroke-width="1"/>`).join("");
  const stripes = Array.from({ length: total }, (_, i) => {
    const x = 760 - i * 34;
    return i < done
      ? `<rect x="${x}" y="4" width="14" height="40" fill="#15211e"/>`
      : `<rect x="${x}" y="4" width="14" height="40" fill="none" stroke="#8b978f" stroke-dasharray="3 3"/>`;
  }).join("");
  const holder = make("div");
  holder.innerHTML = `<svg class="belt" viewBox="0 0 802 70" role="img" aria-label="${done} of ${total} stripes earned">
    <rect x="1" y="4" width="800" height="40" fill="#fff" stroke="#15211e" stroke-width="2"/>${stitches}${stripes}
    <path d="M232 40l-34 28h34l28-24zM288 40l34 28h-34l-28-24z" fill="#fff" stroke="#15211e" stroke-width="2"/>
    <path d="M226 1h68l8 23-8 23h-68l-8-23z" fill="#fff" stroke="#15211e" stroke-width="2"/>
    <path d="M234 1l52 46M248 1l46 40" stroke="#c9d0c6"/>
  </svg>`;
  return holder.firstElementChild;
}

// Show every course with its progress.
async function showCourses() {
  const [{ courses }, { terms }] = await Promise.all([getJSON("/courses"), getJSON("/phrases")]);
  const parts = [makeFloor(terms)];
  const passed = loadList("passed");
  let foundNext = false;
  for (const course of courses) {
    const lessons = course.modules.flatMap((module) => module.lessons);
    const done = lessons.filter((lesson) => passed.includes(lesson.id)).length;
    const progress = make("section", "", { className: "progress" });
    progress.append(
      make("h2", course.title),
      make("p", `${done} of ${lessons.length} lessons passed. Each one adds a stripe to your practice belt, which is not a karate rank.`),
      makeBelt(done, lessons.length),
    );
    parts.push(progress);
    course.modules.forEach((module, index) => {
      const list = make("ul", "", { className: index % 2 ? "mats flip" : "mats" });
      for (const lesson of module.lessons) {
        let state = `${lesson.term_ids.length} words`;
        if (passed.includes(lesson.id)) {
          state += ", passed";
        } else if (!foundNext) {
          foundNext = true;
          state += ", up next";
        }
        const link = make("a", "", { href: `#${lesson.id}` });
        link.append(make("strong", lesson.title), make("span", lesson.intro), make("span", state, { className: "state" }));
        const item = make("li");
        item.append(link);
        list.append(item);
      }
      parts.push(make("h2", module.title), list);
    });
  }
  page.className = "";
  page.replaceChildren(...parts);
}

function makeTerm(term) {
  const row = make("div", "", { className: "term" });
  const button = make("button", "Play", { className: "quiet" });
  button.setAttribute("aria-label", `Play ${term.romaji}`);
  button.addEventListener("click", () => speak(term.reading));
  const actions = make("div", "", { className: "actions" });
  actions.append(button, makeSaveButton({ heard: term.reading, status: "match", term, context: null, note: "" }));
  row.append(
    make("span", term.japanese, { className: "japanese", lang: "ja" }),
    make("span", `${term.romaji} = ${term.english}`, { className: "meaning" }),
    actions,
  );
  return row;
}

async function showLesson(lessonId) {
  const lesson = await getJSON(`/lessons/${encodeURIComponent(lessonId)}`);
  const parts = [
    make("a", "All lessons", { href: "#" }),
    make("h1", lesson.title),
    make("p", lesson.intro),
    ...lesson.terms.map(makeTerm),
    make("p", lesson.tip, { className: "tip" }),
  ];
  if (lesson.terms.some((term) => !term.verified)) {
    parts.push(make("p", "These terms come from published glossaries and have not been checked by an instructor yet. The audio is a computer voice.", { className: "soft" }));
  }
  parts.push(await makeQuiz(lessonId));
  page.className = "narrow";
  page.replaceChildren(...parts);
}

async function showPage() {
  const lessonId = decodeURIComponent(location.hash.slice(1));
  try {
    await (lessonId === "" ? showCourses() : showLesson(lessonId));
  } catch (error) {
    page.replaceChildren(
      make("h1", "This page could not load"),
      make("p", `${error.message}. Try refreshing the page.`),
      make("a", "All lessons", { href: "#" }),
    );
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showPage);
showPage();
