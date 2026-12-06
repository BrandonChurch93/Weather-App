// What a built text of the product must never hold (fault 122): the marks of a development build and the folders
// of the machine that built it. A pure function, so `npm run build` and a test read the same rule.
//
// Why it is here: tools/build.mjs loads the config's checks through a Vite dev server before it builds, and a dev
// server leaves `process.env.NODE_ENV` at "development" in the process after it closes. A build that reads it is
// a development build: React's development code, a record of the file and the line of every element, and the
// builder's own folders, in a public app, and tens of kB over the program's limit.

/** The marks, each with the words the build prints. `test` answers whether the text holds it. */
export const DEV_MARKS = [
  { name: 'jsxDEV', says: 'holds jsxDEV (the development JSX runtime)', test: (text) => text.includes('jsxDEV') },
  { name: 'react_stack_bottom_frame', says: 'holds react_stack_bottom_frame (React\'s development code)', test: (text) => text.includes('react_stack_bottom_frame') },
  { name: '/home/', says: 'names a folder under /home/ (the building machine\'s)', test: (text) => /\/home\/[A-Za-z0-9._-]+/.test(text) },
  { name: '/tmp/', says: 'names a folder under /tmp/ (the building machine\'s)', test: (text) => /\/tmp\/[A-Za-z0-9._-]+/.test(text) },
];

/** The marks a built text holds, by name; empty for a clean text. */
export function devMarksIn(text) {
  return DEV_MARKS.filter((mark) => mark.test(text)).map((mark) => mark.name);
}

/** The lines `npm run build` fails with for one built file; none for a clean one. */
export function devProblems(name, text) {
  return DEV_MARKS.filter((mark) => mark.test(text)).map((mark) => `${name} ${mark.says}: a development build, or a path of the machine, reached dist/.`);
}

/** How many times each mark stands in a text (for a report; the check itself asks only whether). */
export function devMarkCounts(text) {
  const count = (pattern) => (text.match(pattern) ?? []).length;
  return { jsxDEV: count(/jsxDEV/g), react_stack_bottom_frame: count(/react_stack_bottom_frame/g), '/home/': count(/\/home\/[A-Za-z0-9._-]+/g), '/tmp/': count(/\/tmp\/[A-Za-z0-9._-]+/g) };
}
