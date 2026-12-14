const shapes = {
  p: "M21 51Q21 43 27 39Q24 37 25 34Q26 31 30 30A10 10 0 1 1 42 30Q46 31 47 34Q48 37 45 39Q51 43 51 51Z",
  r: "M21 51L24 30L17 24V12H25V19H32V12H40V19H47V12H55V24L48 30L51 51Z",
  b: "M19 51Q28 46 28 41C15 31 25 21 34 15A4.5 4.5 0 1 1 38 15C47 21 57 31 44 41Q44 47 53 51Z",
  n: "M16 51Q17 43 30 36Q36 33 34 28L20 36L13 34L11 27L24 14L22 6L32 11L39 7L40 13Q58 19 56 51Z",
  q: "M21 51L11 21L25 34L23 16L33 32L36 11L40 32L50 16L48 34L61 21L51 51Z",
  k: "M22 51C21 44 10 35 14 26Q20 16 32 27L36 19L40 27Q52 16 58 26C62 35 51 44 50 51Z",
};
function piece(c) {
  const t = c.toLowerCase(),
    w = t !== c,
    ink = "#192521",
    cream = "#fffbed",
    line = w ? ink : cream;
  const trim = {
    p: "M28 38H44",
    r: "M24 30H48M22 24H50",
    b: "M26 40H46M32 30L40 21",
    n: "M29 20L26 21M41 24Q46 37 33 45M16 29L17 28",
    q: "M22 44Q36 39 50 44",
    k: "M22 43Q36 38 50 43M32 27L36 35L40 27",
  }[t];
  return `<svg viewBox="0 0 72 72" aria-hidden="true"><g fill="${w ? cream : ink}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 ${t === "k" ? '<path stroke-width="5" d="M36 8V21M30 13H42"/>' : ""}
 <path d="${shapes[t]}"/>${
   t === "q"
     ? [
         [11, 21],
         [23, 16],
         [36, 11],
         [50, 16],
         [61, 21],
       ]
         .map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.2"/>')
         .join("")
     : ""
 }
 <path d="M${t === "p" ? "21 51H51L56 58V62H16V58Z" : "17 51H55L60 58V62H12V58Z"}"/>
 <path d="${trim}M${t === "p" ? 22 : 18} 51H${t === "p" ? 50 : 54}" fill="none" stroke="${line}" stroke-width="${w ? 3 : 2.3}"/></g></svg>`;
}
const icons = {
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01",
  down: "M6 9l6 6 6-6",
  next: "M3 12h17m-7-7 7 7-7 7",
  take: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  trap: "M12 2 1.5 21h21ZM12 9v5m0 3.5v.1",
  replay: "M3 4v6h6M3 10a9 9 0 1 1 1 7",
  flame:
    "M13 2c1 7-6 6-4 12-2-1-3-3-3-4-6 10 3 12 6 12 7 0 11-8 5-14 0 3-1 4-2 4 2-4 0-8-2-10Z",
  score: "M6 3h12v5q0 7-6 7T6 8ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6m-5 0h10",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  check: "M4 12l5 5 11-11",
};
function icon(n) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[n] +
    '"/></svg>'
  );
}
