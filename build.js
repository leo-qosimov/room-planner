/* Two builds from one source.
   The Artifact publisher supplies its own <!doctype>/<head>/<body>, so the artifact
   file must NOT have them. A repo copy must. This keeps the two in step.

   node build.js wrap    src/room-planner.html  -> index.html        (standalone)
   node build.js strip   index.html             -> src/room-planner.html (artifact) */
const fs = require('fs');
const path = require('path');

const HEAD_EXTRA = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="description" content="A drag-and-drop planner for a small room: true-scale plan view, live 3D, and instant clearance checks.">
`;

const mode = process.argv[2];
const from = process.argv[3];
const to   = process.argv[4];
if(!mode || !from || !to){ console.error('usage: node build.js wrap|strip <in> <out>'); process.exit(1); }

let s = fs.readFileSync(from, 'utf8');

if(mode === 'wrap'){
  if(/<!doctype/i.test(s)){ console.error('already a full document'); process.exit(1); }
  const i = s.indexOf('</style>');
  if(i < 0){ console.error('no </style> found — cannot split head from body'); process.exit(1); }
  const head = s.slice(0, i + '</style>'.length);
  const body = s.slice(i + '</style>'.length).replace(/^\s*\n/, '');
  s = '<!doctype html>\n<html lang="en">\n<head>\n' + HEAD_EXTRA + head + '\n</head>\n<body>\n' + body + '\n</body>\n</html>\n';
} else if(mode === 'strip'){
  if(!/<!doctype/i.test(s)){ console.error('already stripped'); process.exit(1); }
  const h0 = s.indexOf('<head>'), h1 = s.indexOf('</head>');
  const b0 = s.indexOf('<body>'), b1 = s.lastIndexOf('</body>');
  if(h0 < 0 || h1 < 0 || b0 < 0 || b1 < 0){ console.error('unexpected document shape'); process.exit(1); }
  let head = s.slice(h0 + 6, h1);
  // drop the tags the artifact wrapper provides itself
  head = head.replace(/^[ \t]*<meta\b[^>]*>[ \t]*\r?\n/gim, '');
  s = head.replace(/^\s*\n/, '') + '\n' + s.slice(b0 + 6, b1).replace(/^\s*\n/, '');
} else { console.error('unknown mode ' + mode); process.exit(1); }

fs.mkdirSync(path.dirname(path.resolve(to)), { recursive: true });
fs.writeFileSync(to, s);
console.log(mode + ': ' + from + ' -> ' + to + '  (' + Math.round(s.length/1024) + ' KB)');
