import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { readCourse } from "../src/content/course.ts";
import { buildSite } from "../src/site/build.ts";

const exampleCourse = path.resolve(import.meta.dirname, "../example");

// Builds a copy of the example course, so that dist/ is not written into
// this repository.
function copyOfExampleCourse(): string {
  const courseDir = mkdtempSync(path.join(tmpdir(), "canon-test-"));
  cpSync(exampleCourse, courseDir, { recursive: true });
  return courseDir;
}

test("building the example course writes the home page, lesson, and assets", async () => {
  const outDir = await buildSite(copyOfExampleCourse());

  const home = readFileSync(path.join(outDir, "index.html"), "utf8");
  expect(home).toContain('<a href="lessons/first-lesson/">The first lesson</a>');
  expect(home).toContain(': <span class="lesson-summary">A lesson for the tests.</span>');
  expect(home).not.toContain("quiz");

  const lesson = readFileSync(path.join(outDir, "lessons/first-lesson/index.html"), "utf8");
  expect(lesson).toContain("<h1>The first lesson</h1>");
  expect(lesson).toContain('href="../../lectures/first-lecture.html"');
  expect(lesson).toContain('href="https://example.org/course/blob/main/lectures/first-lecture.md"');
  expect(lesson).toContain('href="https://example.org/course/blob/main/lessons/first-lesson.md"');
  expect(lesson).toContain("<h3>Two heads</h3>");
  expect(lesson.match(/<details>/g)).toHaveLength(1);
  expect(lesson).toContain("<summary>Solution</summary>");
  expect(lesson).toContain("<h4>Step 1: Count the outcomes</h4>");
  expect(lesson).not.toContain("quiz");
  expect(lesson).not.toContain("EventSource");

  expect(existsSync(path.join(outDir, "assets/style.css"))).toBe(true);
  expect(existsSync(path.join(outDir, "assets/katex/katex.min.css"))).toBe(true);
  expect(existsSync(path.join(outDir, "assets/katex/fonts/KaTeX_Main-Regular.woff2"))).toBe(true);
});

test("the course's visuals are bundled into one script that the pages load", async () => {
  const outDir = await buildSite(copyOfExampleCourse());

  const script = readFileSync(path.join(outDir, "assets/visuals.js"), "utf8");
  expect(script).toContain('customElements.define("visual-example-visual"');

  const lesson = readFileSync(path.join(outDir, "lessons/first-lesson/index.html"), "utf8");
  expect(lesson).toContain('<script type="module" src="../../assets/visuals.js"></script>');
});

test("a lecture deck is one file that holds its styles, fonts, and scripts", async () => {
  const outDir = await buildSite(copyOfExampleCourse());

  const home = readFileSync(path.join(outDir, "index.html"), "utf8");


  const deck = readFileSync(path.join(outDir, "lectures/first-lecture.html"), "utf8");
  expect(deck.match(/<section class="slide">/g)).toHaveLength(3);
  // Nothing is loaded from another file.
  expect(deck).not.toContain("<link");
  expect(deck).not.toMatch(/<script[^>]* src=/);
  expect(deck).not.toContain("url(fonts/");
  expect(deck).toContain("url(data:font/woff2;base64,");
  expect(deck).toContain('customElements.define("visual-example-visual"');
});

test("a lesson that names a visual with no file is an error", async () => {
  const courseDir = copyOfExampleCourse();
  rmSync(path.join(courseDir, "visuals"), { recursive: true });

  await expect(buildSite(courseDir)).rejects.toThrow(
    'first-lesson.md: uses the visual "example-visual", but visuals/example-visual.ts does not exist.',
  );
});

test("the manifest lists the problems for each lesson", () => {
  const course = readCourse(exampleCourse);
  expect(course.lessons).toEqual([
    { id: "first-lesson", summary: "A lesson for the tests.", problemIds: ["coin-flips"], lectureIds: ["first-lecture"] },
  ]);
});

test("a folder without course.yaml is an error", () => {
  expect(() => readCourse(tmpdir())).toThrow("course.yaml: not found");
});

// The dev build is used so that the test does not start a browser to print
// the PDF.
test("a course with a syllabus.md gets a syllabus page and a link to it", async () => {
  const outDir = await buildSite(copyOfExampleCourse(), { liveReload: true });

  const home = readFileSync(path.join(outDir, "index.html"), "utf8");
  expect(home).toContain('<a href="./syllabus/">');
  expect(home).not.toContain("syllabus.pdf");

  const syllabus = readFileSync(path.join(outDir, "syllabus/index.html"), "utf8");
  expect(syllabus).toContain('<p class="syllabus-label">Syllabus</p>');
  expect(syllabus).toContain("<th>Instructor</th>");
  expect(syllabus).toContain("<hr>");
  expect(syllabus).toContain("<h2>Course record</h2>");
});
