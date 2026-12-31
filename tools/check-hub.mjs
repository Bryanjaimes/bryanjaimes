import assert from 'node:assert/strict';
import { projects } from '../src/lib/portfolio.mjs';
import { homeHtml, projectHtml } from '../src/lib/hub-render.mjs';

const slugs = new Set();
const home = homeHtml();
assert.equal((home.match(/<h1\b/g) || []).length, 1, 'Home must have one primary heading');
assert.match(home, /class="earthrise" aria-hidden="true"/);
assert.match(home, /class="earth-scroll" href="#contact"/);
assert.match(home, /id="contact"/);
for (const project of projects) {
  assert.match(project.slug, /^[a-z0-9-]+$/);
  assert(!slugs.has(project.slug), `Duplicate slug: ${project.slug}`);
  slugs.add(project.slug);
  const html = projectHtml(project);
  assert(!html.includes('class="earthrise"'), 'The scene belongs only on the home page');
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert(!html.includes('localhost'), 'Public project pages must not launch localhost');
  for (const value of [project.source, project.demo, project.attribution?.url].filter(Boolean)) {
    assert(value.startsWith('https://') || value.startsWith('/demos/'), `Unexpected link: ${value}`);
  }
}
const untrustedTitle = '<img src=x onerror=alert(1)>';
assert(!projectHtml({ ...projects[0], title: untrustedTitle }).includes(untrustedTitle), 'Project content must be escaped');
assert(home.includes('/demos/') === false, 'Demo entry should go through project context');
assert(!home.includes('resume.pdf'), 'Missing resume must not be linked');
console.log(`Passed content and rendering checks for ${projects.length} projects.`);

if (process.argv.includes('--http')) {
  const base = 'http://127.0.0.1:4173';
  const pages = ['/', ...projects.map(project => `/projects/${project.slug}`), '/hub/hub.css', '/hub/architecture.css', '/hub/architecture.js', '/hub/earthrise.js', ...['day', 'night', 'moon', 'earthrise', 'earthrise-mobile', 'arrival'].map(name => `/hub/${name}.webp`), '/hub/hub.js', '/demos/pupuseria/index.html', '/demos/pupuseria/styles.css', '/demos/pupuseria/app.js'];
  for (const path of pages) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, `${path} must load`);
  }
  for (const path of ['/opendeploy', '/projects/opendeploy', '/projects/live-fact-checker', '/projects/sasha']) {
    assert.equal((await fetch(base + path)).status, 404, `${path} must be removed`);
  }
  assert.equal((await fetch(base + '/projects/not-a-project')).status, 404);
  console.log(`Passed ${pages.length} HTTP route checks, the removed routes, and the missing-project check.`);
}

// Exercise the public diagram index with JavaScript disabled.
const architecture = projects.find(project => project.slug === 'architecture');
assert(architecture && home.includes('href="/projects/architecture"'));
const gallery = projectHtml(architecture);
const diagrams = Array.from(gallery.matchAll(/<article class="lab-case" id="([a-z0-9-]+)"/g), m => m[1]);
assert.equal(diagrams.length, 10);
assert.equal(new Set(diagrams).size, 10);
for (const id of diagrams) assert(gallery.includes('href="#' + id + '"'));
assert.equal((gallery.match(/data-node="/g) || []).length, 80);
assert.equal((gallery.match(/<pre>flowchart TD/g) || []).length, 10);
assert(!gallery.includes('Private interview practice'));
console.log('Passed Architecture Lab index and diagram checks.');
