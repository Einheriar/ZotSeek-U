import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIndexProgressHost } from '../src/utils/index-progress-notification';

const URI = 'chrome://zotero/content/progressWindow.xhtml';

function makePopup(height = 300) {
  const events = new Map<string, (event?: any) => void>();
  const attributes = new Set(['customtitlebar']);
  const document = {
    documentURI: URI,
    documentElement: {
      style: {},
      setAttribute: (name: string) => attributes.add(name),
      removeAttribute: (name: string) => attributes.delete(name),
      toggleAttribute: (name: string, on: boolean) => on ? attributes.add(name) : attributes.delete(name),
    },
    getElementById: () => null,
  };
  const moves: number[][] = [];
  const native = { visibility: false };
  const window = {
    document,
    screenX: 0,
    screenY: 0,
    closed: false,
    outerWidth: 420,
    outerHeight: height,
    sizeToContent: () => undefined,
    moveTo: (x: number, y: number) => {
      window.screenX = x;
      window.screenY = y;
      moves.push([x, y]);
    },
    addEventListener: (event: string, listener: () => void) => events.set(event, listener),
  };
  return {
    window, attributes, moves, native,
    get app() {
      return { docShell: { domWindow: window }, QueryInterface: () => native };
    },
    load: () => events.get('load')?.(),
    unload: () => {
      window.closed = true;
      native.visibility = false;
      events.get('unload')?.({ target: document });
    },
  };
}

test('index alerts use the monitor work area and unstack when a window closes', async t => {
  const global = globalThis as any;
  const previousZotero = global.Zotero;
  const previousServices = global.Services;
  const previousComponents = global.Components;
  const first = makePopup();
  const second = makePopup(140);
  const third = makePopup(210);
  const fallback = makePopup();
  const pending = [first, second, third];
  const removed: unknown[] = [];
  const mainClose = new Set<EventListener>();
  global.Zotero = {
    isWin: true,
    getMainWindow: () => ({
      screen: { availLeft: -1920, availTop: -40, availWidth: 1920, availHeight: 1040 },
      openDialog: () => fallback.window,
      addEventListener: (_event: string, listener: EventListener) => mainClose.add(listener),
      removeEventListener: (_event: string, listener: EventListener) => mainClose.delete(listener),
      matchMedia: () => ({ matches: reduceMotion }),
      performance: { now: () => animationTime },
      setTimeout: (callback: () => void, delay: number) => {
        if (!delay) { callback(); return 0; }
        const id = ++lastTimer;
        timers.set(id, callback);
        return id;
      },
      clearTimeout: (id: number) => timers.delete(id),
    }),
    ProgressWindowSet: { remove: (win: unknown) => removed.push(win) },
    debug: () => undefined,
  };
  let reduceMotion = true;
  let animationTime = 0;
  let lastTimer = 0;
  const timers = new Map<number, () => void>();
  const shell = {
    SIZE_TO_CONTENT: -1,
    createTopLevelWindow: (parent: unknown, uri: string, flags: number, width: number, height: number) => {
      assert.deepEqual([parent, uri, flags, width, height], [null, URI, 15, -1, -1]);
      return pending.shift()!.app;
    },
  };
  global.Components = {
    classes: { '@mozilla.org/appshell/appShellService;1': { getService: () => shell } },
    interfaces: {
      nsIWebBrowserChrome: {
        CHROME_OPENAS_CHROME: 1, CHROME_OPENAS_DIALOG: 2, CHROME_ALERT: 4, CHROME_ALWAYS_ON_TOP: 8,
      },
    },
  };
  global.Services = {
    io: { newURI: (uri: string) => uri },
    ww: { openWindow: () => { throw Error('Window watcher failed'); } },
  };
  t.after(() => {
    global.Zotero = previousZotero;
    global.Services = previousServices;
    global.Components = previousComponents;
  });

  const firstHost = createIndexProgressHost();
  const secondHost = createIndexProgressHost();
  const thirdHost = createIndexProgressHost();
  for (const host of [firstHost, secondHost, thirdHost]) {
    (host.window as any).openDialog(URI, '', '');
    host.window!.addEventListener('close', () => undefined);
  }
  const loaded = new Promise(resolve => firstHost.afterLoad(resolve));
  second.load();
  third.load();
  await Promise.resolve();
  assert.equal(second.native.visibility, false, 'a window that loads first must wait for earlier requests');
  first.load();
  assert.equal(await loaded, first.window);
  assert.equal(first.native.visibility, true);
  assert.equal(first.attributes.has('customtitlebar'), false);
  assert.deepEqual(first.moves[first.moves.length - 1], [-444, 672]);
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 520]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 298]);

  first.window.outerHeight = 335;
  assert.equal(firstHost.reposition(), true);
  assert.deepEqual(first.moves[first.moves.length - 1], [-444, 637]);
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 485]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 263]);

  const progress = thirdHost.manage({ startCloseTimer: (_ms?: number) => assert.fail('native close timer'), close: third.unload });
  progress.startCloseTimer(500);
  assert.equal(timers.size, 1);
  first.window.outerHeight = 800;
  firstHost.reposition();
  assert.equal(second.native.visibility, true);
  assert.equal(third.native.visibility, false);
  assert.equal(timers.size, 0, 'a running countdown pauses on leaving the screen');
  progress.startCloseTimer(500);
  assert.equal(timers.size, 0, 'a completion received while waiting does not expire');
  first.unload();
  assert.equal(third.native.visibility, true);
  assert.equal(timers.size, 1, 'timer resumes when admitted');
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 832]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 610]);
  timers.values().next().value!();
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 832]);
  second.unload();
  assert.deepEqual(removed, [first.window, third.window, second.window]);
  assert.equal(mainClose.size, 0);

  reduceMotion = false;
  const bottom = makePopup(530);
  const middle = makePopup(280);
  const waiting = makePopup(270);
  pending.push(bottom, middle, waiting);
  for (const fixture of [bottom, middle, waiting]) {
    const host = createIndexProgressHost();
    (host.window as any).openDialog(URI, '', '');
    fixture.load();
  }
  await Promise.resolve();
  assert.equal(waiting.native.visibility, false);
  const originalTop = middle.window.screenY;
  bottom.unload();
  assert.equal(middle.window.screenY, originalTop);
  assert.equal(waiting.native.visibility, false);
  const runFrame = (time: number) => {
    animationTime = time;
    const [id, callback] = timers.entries().next().value!;
    timers.delete(id);
    callback();
  };
  runFrame(75);
  assert.ok(middle.window.screenY > originalTop && middle.window.screenY < 692);
  assert.equal(waiting.native.visibility, false, 'the queued window stays hidden until the slide ends');
  runFrame(155);
  assert.equal(middle.window.screenY, 692);
  assert.equal(waiting.native.visibility, true);
  assert.equal(waiting.window.screenY + waiting.window.outerHeight + 12, middle.window.screenY);
  waiting.unload();
  middle.unload();

  shell.createTopLevelWindow = () => { throw Error('App shell failed'); };
  const fallbackHost = createIndexProgressHost();
  assert.equal((fallbackHost.window as any).openDialog(URI, '', ''), fallback.window);
  fallback.load();
  assert.equal(fallbackHost.reposition(), false);
  assert.equal(fallback.attributes.has('customtitlebar'), true);
  fallback.unload();
});
