#!/usr/bin/env node
// score.mjs: score one built page against one entry of a golden set.
//
// It opens the page in Chromium at the size stored in screen.json, takes one
// screenshot of exactly that size, and counts the pixels that differ from
// reference.png. It never resizes a picture and never writes into the set.
//
// A Figma frame can have a fractional size, and its export is then rounded to
// whole pixels (300.1 wide at scale 2 would come out 601 pixels wide). An entry for
// such a frame also stores the picture's real size as pixelWidth and pixelHeight.
// The window is then the smallest whole number of CSS pixels that covers the
// picture, and one surplus column or row of device pixels is left out and noted.
//
// Needs three packages in the project: playwright, pixelmatch and pngjs.
// Run it from the project's folder. Read SKILL.md beside this file first.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const USAGE = `Usage:
  node score.mjs --set <set folder> --screen <id> --url <address or file> --out <folder>
                 [--threshold 0.1] [--base <address>] [--ready <selector>]
                 [--timeout 30000] [--browser <path>]

  --set        the golden set folder
  --screen     the screen id: the folder <set>/<id>/ holds reference.png and screen.json
  --url        the built page itself: an http address or a path to an HTML file.
               The route in screen.json is not added to it.
  --base       in place of --url: the address of the site. The route in screen.json is added.
  --out        folder for build.png and diff.png. It may not be inside the set.
  --threshold  pixelmatch color threshold, 0 to 1. How different two colors must be
               before a pixel counts. It is not the pass mark. Default 0.1.
  --ready      a CSS selector the page adds when it is ready. Optional.
  --timeout    the longest wait for the page, fonts and images, in milliseconds. Default 30000.
  --browser    path to a Chromium or Chrome binary. Default: the CHROME_PATH
               environment variable, then the browser Playwright installed.

screen.json: "width" and "height" are the frame's size in CSS pixels. When it also
holds "pixelWidth" and "pixelHeight" (the real pixel size of reference.png), the
window is the smallest whole CSS size that covers the picture at the stored scale.
A screenshot one device pixel wider or taller than reference.png for that reason
alone has its last column or row left out, with a note. Nothing is ever resized.
"required" holds plain strings, or objects with a "text" string. Each one needs a
place of its own in the page's text: a label is not found inside a longer required string.

Prints one line of JSON. percent and comparedShare are both percentages.
Exit code: 0 on PASS and on NO MARK, 1 on FAIL, 2 when the check could not run.`;

class CannotRun extends Error {}

const stop = (message) => {
  throw new CannotRun(message);
};

function parseArgs(argv) {
  const known = ['set', 'screen', 'url', 'base', 'out', 'threshold', 'ready', 'timeout', 'browser'];
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const word = argv[i];
    if (word === '--help' || word === '-h') {
      process.stdout.write(`${USAGE}\n`);
      process.exit(0);
    }
    const name = word.startsWith('--') ? word.slice(2) : '';
    if (!known.includes(name)) stop(`Unknown option "${word}".\n${USAGE}`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) stop(`Option --${name} needs a value.`);
    args[name] = value;
    i += 1;
  }
  for (const name of ['set', 'screen', 'out']) {
    if (!args[name]) stop(`Option --${name} is required.\n${USAGE}`);
  }
  if (!args.url && !args.base) stop(`Give --url (the page itself) or --base (the site).\n${USAGE}`);
  if (args.url && args.base) stop('Give --url or --base, not both.');
  return args;
}

// A bare import resolves from this file's folder, so a copy of the script in a
// skills folder would find nothing. Look in the working folder first.
async function load(name) {
  const starts = [pathToFileURL(path.join(process.cwd(), 'package.json')).href, import.meta.url];
  for (const start of starts) {
    try {
      const file = createRequire(start).resolve(name);
      return await import(pathToFileURL(file).href);
    } catch {
      // Try the next place.
    }
  }
  try {
    return await import(name);
  } catch {
    return stop(
      `Cannot find the package "${name}". Install playwright, pixelmatch and pngjs in the project, ` +
        'and run this command from the project folder.',
    );
  }
}

const isWholeNumber = (value) => Number.isInteger(value) && value >= 0;

function readEntry(setDir, screenId) {
  const dir = path.join(setDir, screenId);
  const jsonFile = path.join(dir, 'screen.json');
  const referenceFile = path.join(dir, 'reference.png');
  if (!fs.existsSync(jsonFile)) stop(`No screen.json at ${jsonFile}.`);
  if (!fs.existsSync(referenceFile)) stop(`No reference.png at ${referenceFile}.`);

  let entry;
  try {
    entry = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  } catch (error) {
    stop(`screen.json is not valid JSON: ${error.message}`);
  }

  // pixelWidth and pixelHeight are the real pixel size of reference.png. With them, the
  // frame's own size may be fractional, as Figma gives it. Without them it must be whole.
  const hasPixelSize = entry.pixelWidth !== undefined || entry.pixelHeight !== undefined;
  if (hasPixelSize) {
    for (const name of ['pixelWidth', 'pixelHeight']) {
      if (!Number.isInteger(entry[name]) || entry[name] <= 0) {
        stop(`screen.json: "${name}" must be a whole number above 0, the real pixel size of reference.png. Give both or neither.`);
      }
    }
  }
  for (const name of ['width', 'height']) {
    const value = entry[name];
    if (hasPixelSize) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        stop(`screen.json: "${name}" must be a number above 0, the frame's size in CSS pixels as Figma gives it.`);
      }
    } else if (!Number.isInteger(value) || value <= 0) {
      stop(
        `screen.json: "${name}" must be a whole number above 0, in CSS pixels. ` +
          'A frame with a fractional size also needs "pixelWidth" and "pixelHeight", the real pixel size of reference.png.',
      );
    }
  }
  if (typeof entry.scale !== 'number' || !(entry.scale > 0)) {
    stop('screen.json: "scale" must be a number above 0, the export scale of reference.png.');
  }

  // A required entry is a plain string, or an object with a "text" string. Other fields of the object are not read.
  const rawRequired = entry.required ?? [];
  if (!Array.isArray(rawRequired)) stop('screen.json: "required" must be a list of visible strings.');
  const required = rawRequired.map((item) => (item !== null && typeof item === 'object' ? item.text : item));
  if (required.some((text) => typeof text !== 'string' || text.trim() === '')) {
    stop('screen.json: "required" must be a list of visible strings. An entry may also be an object with a "text" string.');
  }

  const allowed = entry.allowedDifferences ?? [];
  if (!Array.isArray(allowed)) stop('screen.json: "allowedDifferences" must be a list.');
  allowed.forEach((area, index) => {
    const numbersOk =
      area && isWholeNumber(area.x) && isWholeNumber(area.y) && isWholeNumber(area.width) && isWholeNumber(area.height);
    if (!numbersOk || area.width === 0 || area.height === 0) {
      stop(`screen.json: allowedDifferences[${index}] needs x, y, width and height as whole numbers, in reference pixels.`);
    }
    if (typeof area.cause !== 'string' || area.cause.trim() === '' || area.cause.trim().toLowerCase() === 'unknown') {
      stop(`screen.json: allowedDifferences[${index}] has no cause. An allowed difference is written down with its cause.`);
    }
  });

  // Only a missing field, null and "" are empty. 0 is a pass mark.
  let passMark = null;
  const raw = entry.passMark;
  if (raw !== undefined && raw !== null && !(typeof raw === 'string' && raw.trim() === '')) {
    passMark = typeof raw === 'string' ? Number(raw) : raw;
    if (typeof passMark !== 'number' || !Number.isFinite(passMark) || passMark < 0 || passMark > 100) {
      stop('screen.json: "passMark" must be a percentage from 0 to 100, or empty.');
    }
  }

  // The window: the smallest whole CSS size that covers the picture at the stored scale.
  // Without the pixel fields it is the frame's own size, which is whole.
  const cover = (pixels) => Math.ceil(pixels / entry.scale - 1e-9);
  const viewport = hasPixelSize
    ? { width: cover(entry.pixelWidth), height: cover(entry.pixelHeight) }
    : { width: entry.width, height: entry.height };

  return { dir, referenceFile, entry, required, allowed, passMark, hasPixelSize, viewport };
}

function pageAddress(args, entry) {
  if (args.base) {
    const route = typeof entry.route === 'string' ? entry.route.trim() : '';
    if (route === '') stop('screen.json: "route" is empty and --base needs it. Ask the person for the route.');
    return new URL(route, args.base.endsWith('/') ? args.base : `${args.base}/`).href;
  }
  if (/^(https?|file):\/\//i.test(args.url)) return args.url;
  const file = path.resolve(args.url);
  if (!fs.existsSync(file)) stop(`--url is not an address and no file is at ${file}.`);
  return pathToFileURL(file).href;
}

const STILL = `*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  scroll-behavior: auto !important;
  caret-color: transparent !important;
}`;

const within = (promise, ms, what) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new CannotRun(`Gave up after ${ms} ms waiting for ${what}.`)), ms).unref();
    }),
  ]);

async function capture({ chromium, address, entry, viewport, args, timeout }) {
  const executablePath = args.browser || process.env.CHROME_PATH || undefined;
  let browser;
  try {
    browser = await chromium.launch(executablePath ? { executablePath } : {});
  } catch (error) {
    stop(
      `Chromium did not start (${String(error.message).split('\n')[0]}). ` +
        'Give a browser with --browser or CHROME_PATH, or run "npx playwright install chromium".',
    );
  }

  try {
    const { width, height } = viewport;
    const options = { viewport: { width, height }, deviceScaleFactor: entry.scale, reducedMotion: 'reduce' };
    if (entry.theme === 'dark' || entry.theme === 'light') options.colorScheme = entry.theme;
    const context = await browser.newContext(options);
    const page = await context.newPage();

    // Optional: the date the page should believe it is.
    if (typeof entry.date === 'string' && entry.date.trim() !== '' && entry.date !== 'unknown') {
      const date = new Date(entry.date);
      if (Number.isNaN(date.getTime())) stop('screen.json: "date" is not a date. Use a form like 2026-07-29T12:00:00Z.');
      await page.clock.setFixedTime(date);
    }

    let response;
    try {
      response = await page.goto(address, { waitUntil: 'load', timeout });
    } catch (error) {
      stop(`The page did not open: ${String(error.message).split('\n')[0]}`);
    }
    if (response && response.status() >= 400) stop(`The address answered ${response.status()}: ${address}`);

    await page.addStyleTag({ content: STILL });
    if (args.ready) {
      try {
        await page.waitForSelector(args.ready, { state: 'attached', timeout });
      } catch {
        stop(`The page never showed the ready selector "${args.ready}".`);
      }
    }
    await within(page.evaluate(() => document.fonts.ready.then(() => true)), timeout, 'the fonts');

    // Every image that touches the captured area must finish. A lazy image
    // further down never starts, so it is not waited for.
    try {
      await page.waitForFunction(
        ([w, h]) =>
          [...document.images].every((image) => {
            const box = image.getBoundingClientRect();
            const inArea = box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < h && box.left < w;
            return image.complete || (!inArea && image.loading === 'lazy');
          }),
        [width, height],
        { timeout },
      );
    } catch {
      stop(`Gave up after ${timeout} ms waiting for the images.`);
    }
    const facts = await page.evaluate(
      async ([w, h]) => {
        const inArea = (image) => {
          const box = image.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && box.bottom > 0 && box.right > 0 && box.top < h && box.left < w;
        };
        const hasSource = (image) => Boolean(image.getAttribute('src') || image.getAttribute('srcset') || image.currentSrc);
        const done = [...document.images].filter((image) => image.complete);
        await Promise.all(done.map((image) => (image.naturalWidth > 0 ? image.decode().catch(() => {}) : null)));
        const fields = [...document.querySelectorAll('input, textarea')]
          .filter((field) => field.type !== 'hidden' && field.type !== 'password' && field.getClientRects().length > 0)
          .map((field) => field.value || field.placeholder || '');
        const root = document.documentElement;
        return {
          text: [document.body ? document.body.innerText : '', ...fields].join('\n'),
          // Broken: a source was asked for and no picture came. An image element with no source is only noted.
          broken: done
            .filter((image) => image.naturalWidth === 0 && inArea(image) && hasSource(image))
            .map((image) => image.currentSrc || image.src),
          empty: done.filter((image) => image.naturalWidth === 0 && inArea(image) && !hasSource(image)).length,
          pageWidth: root.scrollWidth,
          pageHeight: root.scrollHeight,
        };
      },
      [width, height],
    );

    await page.mouse.move(0, 0);
    const shot = () =>
      page.screenshot({ clip: { x: 0, y: 0, width, height }, animations: 'disabled', caret: 'hide', scale: 'device', timeout });
    const first = await shot();
    const second = await shot();
    return { first, second, facts, version: browser.version() };
  } finally {
    await browser.close();
  }
}

const squash = (text) => text.replace(/\s+/g, ' ').trim();

// Each required string needs a place of its own in the page's text. The longest are placed
// first, so a short label that is also part of a longer required string ("Call" beside
// "Call the customer") is not found inside it. A string listed twice must be there twice.
function missingRequired(required, pageText) {
  const taken = [];
  const order = required
    .map((text, index) => ({ text: squash(text), index }))
    .sort((a, b) => b.text.length - a.text.length || a.index - b.index);
  const missing = new Set();
  for (const { text, index } of order) {
    let from = 0;
    let found = -1;
    while (found < 0) {
      const at = pageText.indexOf(text, from);
      if (at < 0) break;
      const end = at + text.length;
      if (taken.some(([start, stop]) => at < stop && end > start)) from = at + 1;
      else found = at;
    }
    if (found < 0) missing.add(index);
    else taken.push([found, found + text.length]);
  }
  return required.filter((_, index) => missing.has(index));
}

function buildMask(allowed, width, height) {
  const mask = new Uint8Array(width * height);
  for (const area of allowed) {
    const right = Math.min(width, area.x + area.width);
    const bottom = Math.min(height, area.y + area.height);
    for (let y = Math.min(area.y, height); y < bottom; y += 1) {
      mask.fill(1, y * width + Math.min(area.x, width), y * width + right);
    }
  }
  let masked = 0;
  for (let i = 0; i < mask.length; i += 1) masked += mask[i];
  return { mask, masked };
}

const round2 = (value) => Math.round(value * 100) / 100;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const threshold = args.threshold === undefined ? 0.1 : Number(args.threshold);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) stop('--threshold must be a number from 0 to 1.');
  const timeout = args.timeout === undefined ? 30000 : Number(args.timeout);
  if (!Number.isFinite(timeout) || timeout <= 0) stop('--timeout must be a number of milliseconds above 0.');

  const setDir = path.resolve(args.set);
  if (!fs.existsSync(setDir)) stop(`No set folder at ${setDir}.`);
  const { referenceFile, entry, required, allowed, passMark, hasPixelSize, viewport } = readEntry(setDir, args.screen);
  const outDir = path.resolve(args.out);
  const fromSet = path.relative(setDir, outDir);
  if (fromSet === '' || (!fromSet.startsWith('..') && !path.isAbsolute(fromSet))) {
    stop('--out is inside the set folder. This command never writes into a golden set.');
  }
  const address = pageAddress(args, entry);

  const playwright = await load('playwright');
  const pixelmatchModule = await load('pixelmatch');
  const pngjs = await load('pngjs');
  const chromium = playwright.chromium ?? playwright.default?.chromium;
  const pixelmatch = typeof pixelmatchModule.default === 'function' ? pixelmatchModule.default : pixelmatchModule;
  const PNG = pngjs.PNG ?? pngjs.default?.PNG;
  if (!chromium || typeof pixelmatch !== 'function' || !PNG) stop('playwright, pixelmatch or pngjs loaded in a form this command does not know.');

  let reference;
  try {
    reference = PNG.sync.read(fs.readFileSync(referenceFile));
  } catch (error) {
    stop(`reference.png could not be read as a PNG: ${error.message}`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const buildFile = path.join(outDir, 'build.png');
  const diffFile = path.join(outDir, 'diff.png');
  fs.rmSync(buildFile, { force: true });
  fs.rmSync(diffFile, { force: true });

  const { first, second, facts, version } = await capture({ chromium, address, entry, viewport, args, timeout });
  // build.png is the screenshot as it was taken, also when a column or row is left out below.
  fs.writeFileSync(buildFile, second);
  let build = PNG.sync.read(second);
  let before = PNG.sync.read(first);
  const buildSize = `${build.width}x${build.height}`;

  const notes = [];
  const reasons = [];
  if (typeof entry.id === 'string' && entry.id !== path.basename(args.screen)) {
    notes.push(`screen.json says id "${entry.id}", the folder is "${path.basename(args.screen)}"`);
  }
  // An image that did not load is a fault of the build or of the capture, whatever the pixel count says.
  if (facts.broken.length > 0) reasons.push(`${facts.broken.length} image(s) in the captured area did not load: ${facts.broken.join(', ')}`);
  if (facts.empty > 0) notes.push(`${facts.empty} image element(s) in the captured area have no source`);
  if (facts.pageWidth > viewport.width) notes.push(`the page is ${facts.pageWidth} CSS pixels wide, wider than the ${viewport.width} captured`);
  if (facts.pageHeight > viewport.height) notes.push(`the page is ${facts.pageHeight} CSS pixels tall, only the first ${viewport.height} were captured`);

  const pageText = squash(facts.text);
  const requiredMissing = missingRequired(required, pageText);
  if (requiredMissing.length > 0) reasons.push(`${requiredMissing.length} required string(s) missing`);
  // With an empty list there was no text check, so the line must not read as if one passed.
  if (required.length === 0) notes.push('screen.json lists no required text, so the text was not checked');

  // The size check. Nothing is resized, here or anywhere.
  const sizeReasons = [];
  if (hasPixelSize) {
    if (entry.pixelWidth !== reference.width || entry.pixelHeight !== reference.height) {
      sizeReasons.push(
        `size differs: screen.json says reference.png is ${entry.pixelWidth}x${entry.pixelHeight} pixels, the file is ${reference.width}x${reference.height}`,
      );
    }
    // A fractional frame is exported to whole pixels, so the picture may be up to one pixel off the frame times the scale.
    for (const [side, frame, pixels] of [
      ['width', entry.width, entry.pixelWidth],
      ['height', entry.height, entry.pixelHeight],
    ]) {
      if (Math.abs(pixels - frame * entry.scale) >= 1) {
        sizeReasons.push(
          `size differs: the frame's ${side} ${frame} times the scale ${entry.scale} is ${round2(frame * entry.scale)}, ` +
            `and screen.json gives reference.png ${pixels} pixels there`,
        );
      }
    }
  }
  if (sizeReasons.length === 0) {
    // One surplus column or row is left out only when the whole-number window explains it:
    // the picture's size divided by the scale is not whole, and the screenshot is exactly one device pixel more.
    const surplus = (shot, picture, css) =>
      hasPixelSize && shot - picture === 1 && css * entry.scale > picture && css * entry.scale - picture < entry.scale;
    const cutColumn = surplus(build.width, reference.width, viewport.width);
    const cutRow = surplus(build.height, reference.height, viewport.height);
    const widthOk = build.width === reference.width || cutColumn;
    const heightOk = build.height === reference.height || cutRow;
    if (!widthOk || !heightOk) {
      sizeReasons.push(`size differs: reference.png is ${reference.width}x${reference.height}, the screenshot is ${buildSize}`);
      if (hasPixelSize) {
        notes.push(
          `the window was ${viewport.width}x${viewport.height} CSS pixels at scale ${entry.scale}. ` +
            'This command leaves out one device pixel at most, and only when the whole-number window is the cause',
        );
      }
    } else if (cutColumn || cutRow) {
      const cut = (shot) => {
        const part = new PNG({ width: reference.width, height: reference.height });
        PNG.bitblt(shot, part, 0, 0, reference.width, reference.height, 0, 0);
        return part;
      };
      build = cut(build);
      before = cut(before);
      const what = [cutColumn ? 'last column' : null, cutRow ? 'last row' : null].filter(Boolean).join(' and the ');
      notes.push(
        `reference.png is ${reference.width}x${reference.height} pixels and scale ${entry.scale} does not divide it into whole CSS pixels, ` +
          `so the window was ${viewport.width}x${viewport.height} CSS pixels and the screenshot is ${buildSize}. ` +
          `The ${what} of the screenshot ${cutColumn && cutRow ? 'were' : 'was'} left out of the comparison. Nothing was resized`,
      );
    }
  }

  const result = {
    screen: args.screen,
    percent: null,
    comparedShare: null,
    sizeMatch: sizeReasons.length === 0,
    requiredMissing,
    passMark,
    verdict: null,
    imagesNotLoaded: facts.broken.length,
    differingPixels: null,
    comparedPixels: null,
    diffBox: null,
    referenceSize: `${reference.width}x${reference.height}`,
    buildSize,
    threshold,
    browser: `Chromium ${version}`,
    reasons,
    notes,
  };

  if (!result.sizeMatch) {
    // Never resize. A size that differs is a fault in the entry or the export.
    reasons.push(...sizeReasons);
  } else {
    const { width, height } = reference;
    const { mask, masked } = buildMask(allowed, width, height);
    const compared = width * height - masked;
    if (compared === 0) stop('allowedDifferences cover the whole picture, so nothing is left to compare.');

    // Two screenshots in a row must agree outside the allowed areas.
    let moving = 0;
    let seeThrough = 0;
    for (let i = 0; i < mask.length; i += 1) {
      const at = i * 4;
      if (reference.data[at + 3] < 255) seeThrough += 1;
      if (mask[i]) continue;
      if (
        before.data[at] !== build.data[at] ||
        before.data[at + 1] !== build.data[at + 1] ||
        before.data[at + 2] !== build.data[at + 2] ||
        before.data[at + 3] !== build.data[at + 3]
      ) {
        moving += 1;
      }
    }
    if (moving > 0) {
      stop(
        `The page did not hold still: ${moving} pixels changed between two screenshots, outside the allowed areas. ` +
          'Something is moving or still loading. A score of it would mean nothing.',
      );
    }
    if (seeThrough > 0) {
      notes.push(
        `reference.png has ${seeThrough} pixels that are not fully opaque (${round2((seeThrough / mask.length) * 100)}%), ` +
          'which pixelmatch draws over a checkerboard, so they can count as different',
      );
    }

    const a = Buffer.from(reference.data);
    const b = Buffer.from(build.data);
    for (let i = 0; i < mask.length; i += 1) {
      if (!mask[i]) continue;
      a.writeUInt32BE(0x000000ff, i * 4);
      b.writeUInt32BE(0x000000ff, i * 4);
    }
    const diff = new PNG({ width, height });
    const differing = pixelmatch(a, b, diff.data, width, height, { threshold });

    // Where the differences are, and the masked areas painted blue in diff.png.
    let left = width;
    let top = height;
    let right = -1;
    let bottom = -1;
    for (let i = 0; i < mask.length; i += 1) {
      const at = i * 4;
      if (mask[i]) {
        diff.data.writeUInt32BE(0x8fb4ffff, at);
      } else if (diff.data[at] === 255 && diff.data[at + 1] === 0 && diff.data[at + 2] === 0) {
        const x = i % width;
        const y = (i - x) / width;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    fs.writeFileSync(diffFile, PNG.sync.write(diff));

    const exact = (differing / compared) * 100;
    result.percent = round2(exact);
    result.comparedShare = round2((compared / (width * height)) * 100);
    result.differingPixels = differing;
    result.comparedPixels = compared;
    if (right >= 0) result.diffBox = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
    // The verdict uses the exact share, not the rounded one that is printed.
    if (passMark !== null && exact > passMark) reasons.push(`${differing} of ${compared} compared pixels differ, above the pass mark of ${passMark}%`);
  }

  if (reasons.length > 0) result.verdict = 'FAIL';
  else if (passMark === null) result.verdict = 'NO MARK';
  else result.verdict = 'PASS';

  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = result.verdict === 'FAIL' ? 1 : 0;
}

main().catch((error) => {
  const message = error instanceof CannotRun ? error.message : `Unexpected error: ${error?.stack || error}`;
  const screenAt = process.argv.indexOf('--screen');
  const screen = screenAt >= 0 ? (process.argv[screenAt + 1] ?? null) : null;
  process.stderr.write(`score.mjs could not run the check: ${message}\n`);
  process.stdout.write(`${JSON.stringify({ screen, verdict: 'COULD NOT RUN', error: message.split('\n')[0] })}\n`);
  process.exitCode = 2;
});
