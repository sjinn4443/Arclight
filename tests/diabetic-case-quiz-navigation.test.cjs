const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const videosHtml = fs.readFileSync(
  path.join(repoRoot, "public/html/videos.html"),
  "utf8",
);
const nextFlowSource = fs.readFileSync(
  path.join(repoRoot, "public/js/diabeticWorkshopNextFlow.js"),
  "utf8",
);

describe("Diabetic case quiz navigation", () => {
  let page;
  let submit;

  beforeEach(async () => {
    localStorage.clear();
    const template = document.createElement("template");
    template.innerHTML = videosHtml;
    page = template.content.querySelector("#diabeticCaseQuizPage");
    document.body.replaceChildren(page);

    // This suite exercises quiz navigation without rendering the sight canvas.
    jest
      .spyOn(page.querySelector("canvas"), "getContext")
      .mockReturnValue(null);
    const { initializeDiabeticDemoQuizzes } =
      await import("../public/js/diabeticRetinopathyWorkshop.js");
    initializeDiabeticDemoQuizzes();
    submit = page.querySelector("#diabeticCaseQuizSubmit");
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.body.replaceChildren();
  });

  test("shows Sign, Diagnosis and Action together for the current case", () => {
    const labels = Array.from(
      page.querySelectorAll("#diabeticCaseQuizQuestions h3"),
      (label) => label.textContent.trim(),
    );

    expect(labels).toEqual(["Sign", "Diagnosis", "Action"]);
    expect(page.querySelector("#diabeticCaseQuizTitle").textContent).toMatch(
      /^Case \(1\/9\)$/,
    );
    expect(page.querySelector("[data-diabetic-case-question]")).toBeNull();
    expect(page.querySelector("#diabeticCaseQuizProgress")).toBeNull();
  });

  test("enables Submit when all questions have a selection", () => {
    const groups = Array.from(
      page.querySelectorAll(".diabetic-case-quiz__options"),
      (group) => group.querySelector("input"),
    );

    expect(groups).toHaveLength(3);
    expect(submit.disabled).toBe(true);
    groups[0].click();
    groups[1].click();
    expect(submit.disabled).toBe(true);
    groups[2].click();
    expect(submit.disabled).toBe(false);
  });

  test("shows feedback and advances to a fresh set of questions", () => {
    const groups = page.querySelectorAll(".diabetic-case-quiz__options");
    groups.forEach((group) => group.querySelector("input").click());
    submit.click();

    expect(
      page.querySelectorAll(".diabetic-case-quiz__feedback:not([hidden])"),
    ).toHaveLength(3);
    expect(submit.textContent).toBe("Next case >");
    submit.click();

    expect(page.querySelector("#diabeticCaseQuizTitle").textContent).toBe(
      "Case (2/9)",
    );
    expect(
      page.querySelector("#diabeticCaseQuizQuestions input:checked"),
    ).toBeNull();
    expect(submit.textContent).toBe("Submit");
    expect(submit.disabled).toBe(true);
  });

  test("lets shared navigation history handle the quiz back button", () => {
    expect(nextFlowSource).toContain(
      'if (visibleId === "diabeticCaseQuizPage") return false;',
    );
  });
});
