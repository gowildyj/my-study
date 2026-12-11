/**
 * My Study — Shared Exam Engine
 * 공통 객관식 시험 및 채점 모듈
 */

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(label, handler, className = "vocabulary-control") {
  const node = el("button", className, label);
  node.type = "button";
  node.addEventListener("click", handler);
  return node;
}

/* Random order */

export function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/* Question bank validation */

export function validateBank(bank) {
  if (!bank || !Array.isArray(bank.questions)) {
    throw new Error("문제은행 형식이 올바르지 않습니다.");
  }

  const ids = new Set();

  for (const q of bank.questions) {
    if (
      !q ||
      typeof q.id !== "string" ||
      !q.id.trim() ||
      ids.has(q.id) ||
      typeof q.prompt !== "string" ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      q.options.some((option) => typeof option !== "string") ||
      !Number.isInteger(q.answer) ||
      q.answer < 0 ||
      q.answer > 3 ||
      (q.acceptedAnswers !== undefined && (
        !Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length < 2 ||
        new Set(q.acceptedAnswers).size !== q.acceptedAnswers.length ||
        !q.acceptedAnswers.includes(q.answer) ||
        q.acceptedAnswers.some((i) => !Number.isInteger(i) || i < 0 || i > 3)
      )) ||
      !Array.isArray(q.units) ||
      !q.units.length ||
      q.units.some((unit) => !Number.isInteger(unit) || unit < 1) ||
      !["practice", "past"].includes(q.source)
    ) {
      throw new Error(`잘못된 문항 데이터: ${q?.id ?? "unknown"}`);
    }

    if (q.materialId && !Object.hasOwn(bank.materials ?? {}, q.materialId)) {
      throw new Error(`공통 자료 누락: ${q.id}`);
    }

    ids.add(q.id);
  }

  for (const exam of bank.exams ?? []) {
    if (
      !Array.isArray(exam.questionIds) ||
      !exam.questionIds.length ||
      new Set(exam.questionIds).size !== exam.questionIds.length ||
      exam.questionIds.some((id) => !ids.has(id))
    ) {
      throw new Error("기출 시험 데이터가 올바르지 않습니다.");
    }
  }

  return bank;
}

/* Shared exam renderer */

export function renderQuiz(
  host,
  questions,
  {
    mode = "study",
    mixOptions = false,
    materials = {},
    exams = [],
    examTitle = "",
    renderBlocks,
    onExit,
  } = {},
) {
  const originalQuestions = [...questions];
  const examByQuestion = new Map();
  for (const exam of exams) {
    if (!exam.title) continue;
    for (const id of exam.questionIds ?? []) {
      if (!examByQuestion.has(id)) examByQuestion.set(id, exam.title);
    }
  }

  let rows = [];
  let responses = new Map();
  let index = 0;
  let finished = false;
  let reviewFilter = "all";

  function begin(list) {
    rows = list.map((q) => ({
      q,
      order:
        mixOptions && q.shuffleOptions === true
          ? shuffle([0, 1, 2, 3])
          : [0, 1, 2, 3],
    }));

    responses = new Map();
    index = 0;
    finished = false;
    reviewFilter = "all";

    render();
  }

  // Multiple officially accepted alternatives are still a one-selection question.
  function correctOptions(q) {
    return q.acceptedAnswers ?? [q.answer];
  }
  function isCorrect(q) {
    return correctOptions(q).includes(responses.get(q.id));
  }

  function renderMaterial(parent, q) {
    if (typeof renderBlocks !== "function") return;

    if (q.materialId) {
      renderBlocks(parent, materials[q.materialId]?.blocks ?? []);
    }
  }

  function renderQuestionContent(parent, q) {
    renderMaterial(parent, q);

    parent.append(el("h3", "extra-question", q.prompt));

    if (typeof renderBlocks === "function") {
      renderBlocks(parent, q.blocks ?? []);
    }
  }


  /* Neutral learning feedback: status is colored, explanations are not. */
  function renderFeedback(card,q,correct) {
    const feedback=el("section","exam-feedback");
    feedback.setAttribute("aria-label","정답 해설");
    const status=el("strong",`exam-status ${correct?"correct":"wrong"}`,correct?"정답입니다.":"오답입니다.");
    feedback.append(status);
    const body=el("div","exam-detail");
    if(Array.isArray(q.explanationBlocks) && q.explanationBlocks.length && typeof renderBlocks==="function"){
      renderBlocks(body,q.explanationBlocks);
    } else if(q.explanation){
      body.append(el("p","exam-text-fallback",q.explanation));
    }
    if(body.childElementCount)feedback.append(body);
    if(Array.isArray(q.optionExplanations) && q.optionExplanations.length===4){
      const explanations=el("section","exam-choice-analysis");
      explanations.append(el("h4","exam-analysis-title","선택지 하나씩 이해하기"));
      q.optionExplanations.forEach((why,i)=>{
        if(!why)return;
        const item=el("div","exam-analysis-line");
        item.append(el("span","exam-analysis-number",String(i+1)),el("p","",why));
        if(correctOptions(q).includes(i))item.classList.add("is-answer");
        explanations.append(item);
      });
      feedback.append(explanations);
    }
    card.append(feedback);
  }

  function optionContent(node,position,text){
    node.append(el("span","exam-choice-number",String(position+1)),el("span","exam-choice-text",text));
    return node;
  }

  /* Result screen */

  function renderResult(root) {
    const reviewed = rows.filter(({ q }) => mode === "exam" || responses.has(q.id));
    const total = reviewed.length;
    const correct = reviewed.filter(({ q }) => isCorrect(q)).length;
    const wrong = reviewed.filter(({ q }) => !isCorrect(q)).map(({ q }) => q);
    const unanswered = rows.filter(({ q }) => !responses.has(q.id));
    const retry = rows.filter(({ q }) => !isCorrect(q)).map(({ q }) => q);
    const sources = [...new Set(reviewed.map(({q}) => q.source === "past"
      ? (examTitle || examByQuestion.get(q.id) || q.sourceLabel?.replace(/\s*\d+번\s*$/, "") || "기출 문제")
      : "강의록 기반 예상문제"))];

    const score = total ? Math.round((correct / total) * 100) : 0;

    const result = el("section", "theory-card exam-result");

    result.append(
      el("h2", "", "학습 결과"),
      ...(sources.length ? [el("p", "exam-result-source", sources.join("\n"))] : []),
      el("p", "exam-score", `${score}점`),
      el(
        "p",
        "muted",
        mode === "study"
          ? `응답 ${total} / ${rows.length}문제 · 정답 ${correct} · 오답 ${wrong.length} · 미응답 ${rows.length - total} (채점 제외)`
          : `전체 ${total}문제 · 정답 ${correct} · 오답 ${wrong.length}`,
      ),
    );

    const actions = el("div", "theory-actions");

    if (retry.length) {
      actions.append(button("틀린 문제 다시 풀기", () => begin(retry)));
      result.append(el("p", "muted",
        `다시 풀기 대상 ${retry.length}문제 · 오답 ${wrong.length} · 미응답 ${unanswered.length}`));
    }

    actions.append(button("전체 다시 풀기", () => begin(originalQuestions)));

    result.append(actions);
    root.append(result);

    /* Answer review — independent of scoring and retry candidates. */
    const reviewControls = el("div", "theory-actions");
    const reviewList = el("section", "theory-stack");
    reviewList.setAttribute("aria-label", "문제 풀이 해설");
    const filters = [];
    for (const [value, label] of [
      ["all", `전체 풀이 (${total})`],
      ["wrong", `틀린 문제 풀이만 보기 (${wrong.length})`],
    ]) {
      const control = button(label, () => {
        reviewFilter = value;
        updateReview();
      });
      filters.push({ value, control });
      reviewControls.append(control);
    }
    root.append(reviewControls, reviewList);

    function updateReview() {
      for (const { value, control } of filters) {
        control.classList.toggle("active", value === reviewFilter);
        control.setAttribute("aria-pressed", String(value === reviewFilter));
      }
      reviewList.replaceChildren();
      if (reviewFilter === "wrong" && !wrong.length) {
        reviewList.append(el("p", "empty-state", "틀린 문제가 없습니다."));
        return;
      }
      for (const [i, { q, order }] of rows.entries()) {
        if (mode === "study" && !responses.has(q.id)) continue;
        if (reviewFilter === "wrong" && isCorrect(q)) continue;
        const selected = responses.get(q.id);
        const correctAnswer = isCorrect(q);
        const card = el("article", "theory-card");

        card.append(el("p", "eyebrow", `QUESTION ${i + 1}`));
        if (q.source === "past" && q.sourceLabel) card.append(el("p", "muted", q.sourceLabel));

        renderQuestionContent(card, q);

        const choices = el("div", "choice-list");
        for(const [position,optionIndex] of order.entries()){
          const option=optionContent(el("div","extra-choice theory-option"),position,q.options[optionIndex]);
          option.classList.toggle("correct",correctOptions(q).includes(optionIndex));
          option.classList.toggle("wrong",optionIndex===selected&&!correctOptions(q).includes(optionIndex));
          choices.append(option);
        }
        card.append(choices);
        renderFeedback(card,q,correctAnswer);
        reviewList.append(card);
      }
    }
    updateReview();

    if (onExit) {
      root.append(button("목록으로 돌아가기", onExit));
    }
  }

  /* Question screen */

  function render() {
    const root = el("section", "theory-stack theory-quiz");

    host.replaceChildren(root);

    if (!rows.length) {
      root.append(el("p", "empty-state", "등록된 문제가 없습니다."));

      if (onExit) {
        root.append(button("목록으로 돌아가기", onExit));
      }

      return;
    }

    if (finished) {
      renderResult(root);
      return;
    }

    const { q, order } = rows[index];
    const selected = responses.get(q.id);

    const graded = mode === "study" && selected !== undefined;

    /* Progress */

    const progress = document.createElement("progress");

    progress.className = "theory-progress";
    progress.max = rows.length;
    progress.value = responses.size;
    progress.setAttribute("aria-label", "문제 풀이 진행률");

    root.append(
      el(
        "p",
        "muted",
        `${index + 1} / ${rows.length}문제 · 응답 ${responses.size}개`,
      ),
      progress,
    );

    /* Question */

    const card = el("article", "theory-card");

    const sourceLabel =
      q.source === "past"
        ? q.sourceLabel || "기출 문제"
        : "강의록 기반 예상문제";

    card.append(el("p", "eyebrow", sourceLabel));

    renderQuestionContent(card, q);

    /* Options */

    const choices = el("div", "choice-list");
    order.forEach((optionIndex,position)=>{
      const control=button("",()=>{
        if(mode==="study"&&responses.has(q.id))return;
        responses.set(q.id,optionIndex);render();
      },"extra-choice theory-option");
      optionContent(control,position,q.options[optionIndex]);
      control.setAttribute("aria-pressed",String(selected===optionIndex));
      control.classList.toggle("theory-selected",selected===optionIndex);
      if(graded){
        control.disabled=true;
        control.classList.toggle("correct",correctOptions(q).includes(optionIndex));
        control.classList.toggle("wrong",selected===optionIndex&&!correctOptions(q).includes(optionIndex));
      }
      choices.append(control);
    });
    card.append(choices);

    /* Colored correctness label; all educational explanations remain neutral. */
    if(graded)renderFeedback(card,q,isCorrect(q));

    root.append(card);

    /* Navigation */

    const navigation = el("div", "theory-actions");

    const previous = button("이전 문제", () => {
      index--;
      render();
    });

    const next = button("다음 문제", () => {
      index++;
      render();
    });

    previous.disabled = index === 0;
    next.disabled = index === rows.length - 1;

    navigation.append(previous, next);
    root.append(navigation);

    /* Finish */

    const submit = button(
      mode === "exam" ? "시험 제출" : "학습 결과 보기",
      () => {
        if (mode === "exam" ? responses.size !== rows.length : responses.size === 0) return;

        finished = true;
        render();
      },
      "extra-primary",
    );

    submit.disabled = mode === "exam" ? responses.size !== rows.length : responses.size === 0;

    root.append(submit);

    if (onExit) {
      root.append(button("문제 풀이 나가기", onExit));
    }
  }

  begin(originalQuestions);
}
