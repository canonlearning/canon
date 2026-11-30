// Reads a course's syllabus.md, if it has one, into an HTML body.
//
// A syllabus is plain Markdown that starts with "# Syllabus". Three things
// in it are laid out in a way of their own:
//
//   a "## Heading"    a label in a narrow column, with the section's text
//                     beside it
//   a table           the full width, ruled above and below, with no rule
//                     between rows
//   a line of ---     a new page when it is printed
//
// The first table holds the details of the class, one column for each and
// one row. A comma in one of its cells starts a new line, so that
// "Tuesday and Thursday, 2:00 to 3:15" is the days over the time.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { lessonMarkdownToHtml } from "./lesson.ts";

export type Syllabus = {
  html: string;
};

export async function readSyllabus(courseDir: string): Promise<Syllabus | undefined> {
  const file = path.join(courseDir, "syllabus.md");
  if (!existsSync(file)) return undefined;

  const { html, visualNames } = await lessonMarkdownToHtml(readFileSync(file, "utf8"), file);
  if (visualNames.length > 0) {
    throw new Error(`${file}: a syllabus is printed, so it cannot hold a visual.`);
  }
  return { html: withDetailsOnTwoLines(html) };
}

function withDetailsOnTwoLines(html: string): string {
  return html.replace(/<table>[\s\S]*?<\/table>/, (table) =>
    table.replace(/<td>[\s\S]*?<\/td>/g, (cell) => cell.replaceAll(", ", "<br>")),
  );
}
