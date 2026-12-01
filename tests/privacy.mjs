import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const source = fs.readFileSync('privacy.js', 'utf8');
assert.doesNotMatch(source, /gc\.zgo\.at|count\.js|localStorage|document\.cookie/i, 'privacy.js must not load external count.js or use cookies/localStorage');

function pixelHarness({
  hostname = 'jamesabela.github.io',
  inFrame = false,
  dnt = null,
  gpc = false,
  page = '/pythoncopy.html',
  visibilityState = 'visible',
} = {}) {
  const images = [];
  const docListeners = {};
  const win = {
    doNotTrack: undefined,
    addEventListener() {},
  };
  win.self = win;
  win.top = inFrame ? {} : win;

  class MockImage {
    constructor() {
      this.referrerPolicy = '';
      this.src = '';
      images.push(this);
    }
  }

  const scriptEl = page === null ? null : {
    getAttribute(name) {
      return name === 'data-page' ? page : null;
    },
    dataset: { page },
  };

  const doc = {
    title: 'Alice Private Student Work',
    referrer: 'https://school.example/private?student=Alice',
    visibilityState,
    currentScript: scriptEl,
    querySelector() { return scriptEl; },
    querySelectorAll() { return []; },
    addEventListener(ev, fn) { docListeners[ev] = fn; },
  };

  const context = {
    URL,
    Image: MockImage,
    location: {
      hostname,
      search: '?code=print(%22Alice%22)&title=Secret',
      hash: '#student=Alice',
    },
    navigator: {
      doNotTrack: dnt,
      globalPrivacyControl: gpc,
    },
    document: doc,
    window: win,
  };
  vm.runInNewContext(source, context);
  return { images, doc, docListeners };
}

// Live host sends fixed data-page only, ignoring hostile URL/title/referrer
const live = pixelHarness();
assert.equal(live.images.length, 1, 'Live host should send one anonymous pixel');
assert.equal(live.images[0].referrerPolicy, 'no-referrer');
assert.equal(live.images[0].src, 'https://jabela.goatcounter.com/count?p=%2Fpythoncopy.html');
assert.doesNotMatch(live.images[0].src, /Alice|Secret|code=|school\.example/);

// Local previews, iframes, DNT, GPC and invalid data-page must not fire
assert.equal(pixelHarness({ hostname: 'localhost' }).images.length, 0, 'localhost must not send pixel');
assert.equal(pixelHarness({ hostname: '127.0.0.1' }).images.length, 0, '127.0.0.1 must not send pixel');
assert.equal(pixelHarness({ hostname: '' }).images.length, 0, 'file:// must not send pixel');
assert.equal(pixelHarness({ inFrame: true }).images.length, 0, 'iframes must not send pixel');
assert.equal(pixelHarness({ dnt: '1' }).images.length, 0, 'DNT=1 must not send pixel');
assert.equal(pixelHarness({ gpc: true }).images.length, 0, 'GPC=true must not send pixel');
assert.equal(pixelHarness({ page: '/foo.html?secret=1' }).images.length, 0, 'data-page with query must be rejected');
assert.equal(pixelHarness({ page: '/foo.html#secret' }).images.length, 0, 'data-page with hash must be rejected');
assert.equal(pixelHarness({ page: null }).images.length, 0, 'missing data-page must not send pixel');

// Prerender waits until visible
const pre = pixelHarness({ visibilityState: 'prerender' });
assert.equal(pre.images.length, 0, 'prerender must wait before sending pixel');
pre.doc.visibilityState = 'visible';
pre.docListeners.visibilitychange();
assert.equal(pre.images.length, 1, 'pixel should fire once prerendered page becomes visible');

function embedHarness(privateSrc = 'https://docs.google.com/presentation/d/demo/embed') {
  const requests = [];
  const prepended = [];
  const listeners = {};
  const frame = {
    dataset: { privateSrc },
    hidden: false,
    src: '',
    referrerPolicy: '',
    before(el) {
      this.card = el;
    },
  };
  function makeEl(tag) {
    return {
      tag,
      type: '',
      className: '',
      textContent: '',
      href: '',
      target: '',
      rel: '',
      style: { cssText: '' },
      children: [],
      listeners: {},
      removed: false,
      append(...nodes) {
        this.children.push(...nodes);
      },
      addEventListener(ev, fn) {
        this.listeners[ev] = fn;
      },
      remove() {
        this.removed = true;
      },
    };
  }
  const context = {
    URL,
    document: {
      querySelectorAll(sel) {
        return sel === 'iframe[data-private-src]' ? [frame] : [];
      },
      createElement: makeEl,
      body: {
        prepend(el) { prepended.push(el); },
        appendChild(el) { requests.push(el); },
      },
    },
    window: {
      addEventListener(k, fn) { listeners[k] = fn; },
    },
  };
  vm.runInNewContext(source, context);
  const button = frame.card.children.find(c => c.tag === 'button');
  const meta = frame.card.children.find(c => c.tag === 'p');
  const privacyLink = meta ? meta.children.find(c => c.tag === 'a') : null;
  return { frame, card: frame.card, button, privacyLink, requests, prepended };
}

const h = embedHarness('https://docs.google.com/presentation/d/demo/embed');
assert.equal(h.requests.length, 0, 'No analytics requests should be made');
assert.equal(h.prepended.length, 0, 'No opt-in analytics banner should be shown');
assert.equal(h.frame.hidden, true, 'External embed iframe should be hidden until clicked');
assert.equal(h.frame.src, '', 'External embed iframe should not load before click');
assert.match(h.button.textContent, /Google Slides/);
assert.equal(h.privacyLink.href, 'https://policies.google.com/privacy');

h.button.listeners.click();
assert.equal(h.frame.referrerPolicy, 'no-referrer');
assert.equal(h.frame.src, 'https://docs.google.com/presentation/d/demo/embed');
assert.equal(h.frame.hidden, false);
assert.equal(h.card.removed, true);

const yt = embedHarness('https://www.youtube-nocookie.com/embed/demo');
assert.match(yt.button.textContent, /YouTube Video/);
assert.equal(yt.privacyLink.href, 'https://policies.google.com/privacy');

const sp = embedHarness('https://open.spotify.com/embed/show/demo');
assert.match(sp.button.textContent, /Spotify Player/);
assert.equal(sp.privacyLink.href, 'https://www.spotify.com/legal/privacy-policy/');

const files = [...new Set(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.html'], { encoding: 'utf8' }).trim().split('\n'))]
  .filter(file => !/^google[a-f0-9]+\.html$/i.test(file));

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  if (file !== 'privacy.html') assert.match(html, /href="(?:\.\.\/)*privacy.html"/, file);
  assert.match(html, /<meta name="referrer" content="no-referrer">/, file);
  assert.doesNotMatch(html, /src=["'](?:https?:)?\/\/gc\.zgo\.at/, file);
  if (file !== 'privacy.html') assert.doesNotMatch(html, /goatcounter\.com/, file);
  const m = html.match(/<script src="([^"]*privacy.js)"/);
  assert.ok(m, file);
  assert.ok(html.includes(`data-page="/${file}"`), `${file}: fixed page identifier must match its repository path`);
  assert.ok(fs.existsSync(new URL(m[1], new URL(file, `file://${process.cwd()}/`))), file);
  assert.doesNotMatch(html, /<iframe\b[^>]*\ssrc=["']https?:\/\//, file);
}

console.log(`PASS: ${files.length} page links, scripts, referrer policies, embed gates and anonymous GoatCounter pixel controls.`);
