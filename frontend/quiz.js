function makeQuestion(question, number) {
  const box = make("fieldset", "", { id: `question-${question.id}` });
  box.append(make("legend", `${number}. ${question.prompt}`));
  question.options.forEach((option, index) => {
    const label = make("label");
    label.append(
      make("input", "", { type: "radio", name: question.id, value: index }),
      ` ${option}`,
    );
    box.append(label);
  });
  box.append(make("p", "", { className: "feedback" }));
  return box;
}

function showFeedback(form, results) {
  for (const result of results) {
    const feedback = form.querySelector(`#question-${result.id} .feedback`);
    feedback.textContent = result.correct
      ? "Correct"
      : `Not quite. The answer is: ${result.correct_option}`;
    feedback.classList.toggle("wrong", !result.correct);
  }
}

async function makeQuiz(lessonId) {
  const { questions } = await getJSON(`/quiz/${encodeURIComponent(lessonId)}`);
  const form = make("form", "", { className: "quiz" });
  const button = make("button", "Check my answers");
  const summary = make("p", "", { className: "summary" });
  summary.setAttribute("role", "status");
  form.append(make("h2", "Quiz"), ...questions.map((q, i) => makeQuestion(q, i + 1)), button, summary);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    const answers = {};
    for (const [questionId, option] of new FormData(form)) {
      answers[questionId] = Number(option);
    }
    try {
      const grade = await callAPI("/quiz/submit", { lesson_id: lessonId, answers });
      showFeedback(form, grade.results);
      summary.textContent = `You got ${grade.score} of ${grade.total}. `;
      if (!grade.passed) {
        summary.textContent += "Review the terms above, then try again.";
      } else if (markPassed(lessonId)) {
        summary.textContent += "Lesson passed!";
      } else {
        summary.textContent += "Lesson passed, but this browser could not save it.";
      }
    } catch (error) {
      summary.textContent = "Could not check your answers. Please try again.";
    }
    button.disabled = false;
  });
  return form;
}
