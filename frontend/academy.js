const page = document.getElementById("page");

// Make one HTML element with text and settings.
function make(tag, text = "", settings = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  Object.assign(element, settings);
  return element;
}

async function getJSON(path) {
  const response = await fetch(`${API_URL}${path}`);
  if (!response.ok) {
    throw new Error((await response.json()).detail);
  }
  return response.json();
}

function speak(japanese) {
  const speech = new SpeechSynthesisUtterance(japanese);
  speech.lang = "ja-JP";
  speech.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}

async function showCourses() {
  const { courses } = await getJSON("/courses");
  const parts = [];
  for (const course of courses) {
    parts.push(make("h1", course.title));
    for (const module of course.modules) {
      parts.push(make("h2", module.title));
      const list = make("ul", "", { className: "lessons" });
      for (const lesson of module.lessons) {
        const link = make("a", "", { href: `#${lesson.id}` });
        link.append(
          make("strong", lesson.title),
          make("span", `${lesson.term_ids.length} terms`, { className: "soft" }),
        );
        const item = make("li");
        item.append(link);
        list.append(item);
      }
      parts.push(list);
    }
  }
  page.replaceChildren(...parts);
}

function makeTerm(term) {
  const row = make("div", "", { className: "term" });
  const button = make("button", "Play", { className: "quiet" });
  button.setAttribute("aria-label", `Play ${term.romaji}`);
  button.addEventListener("click", () => speak(term.reading));
  row.append(
    make("span", term.japanese, { className: "japanese", lang: "ja" }),
    make("span", `${term.romaji} = ${term.english}`, { className: "meaning" }),
    button,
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
  page.replaceChildren(...parts);
}

async function showPage() {
  const lessonId = decodeURIComponent(location.hash.slice(1));
  try {
    await (lessonId === "" ? showCourses() : showLesson(lessonId));
  } catch (error) {
    page.replaceChildren(
      make("h1", "This page could not load"),
      make("p", `${error.message}. Check that the backend is running, then refresh.`),
      make("a", "All lessons", { href: "#" }),
    );
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", showPage);
showPage();
