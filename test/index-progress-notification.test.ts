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
    },
  };
  const moves: number[][] = [];
  const window = {
    document,
    outerWidth: 420,
    outerHeight: height,
    sizeToContent: () => undefined,
    moveTo: (x: number, y: number) => moves.push([x, y]),
    addEventListener: (event: string, listener: () => void) => events.set(event, listener),
    setTimeout: (callback: () => void) => callback(),
  };
  return {
    window, attributes, moves,
    load: () => events.get('load')?.(),
    unload: () => events.get('unload')?.({ target: document }),
  };
}

test('index alerts use the monitor work area and unstack when a window closes', async t => {
  const global = globalThis as any;
  const previousZotero = global.Zotero;
  const previousServices = global.Services;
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
    }),
    ProgressWindowSet: { remove: (win: unknown) => removed.push(win) },
    debug: () => undefined,
  };
  global.Services = {
    ww: {
      openWindow: (parent: unknown, uri: string, _name: string, features: string) => {
        assert.equal(parent, null);
        assert.equal(uri, URI);
        assert.match(features, /dialog=yes,alert=yes,titlebar=no/);
        return pending.shift()!.window;
      },
    },
  };
  t.after(() => {
    global.Zotero = previousZotero;
    global.Services = previousServices;
  });

  const firstHost = createIndexProgressHost();
  const secondHost = createIndexProgressHost();
  const thirdHost = createIndexProgressHost();
  for (const host of [firstHost, secondHost, thirdHost]) {
    (host.window as any).openDialog(URI, '', '');
    host.window!.addEventListener('close', () => undefined);
  }
  const loaded = new Promise(resolve => firstHost.afterLoad(resolve));
  first.load();
  second.load();
  third.load();
  assert.equal(await loaded, first.window);
  assert.equal(first.attributes.has('customtitlebar'), false);
  assert.deepEqual(first.moves[first.moves.length - 1], [-444, 672]);
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 520]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 298]);

  first.window.outerHeight = 335;
  assert.equal(firstHost.reposition(), true);
  assert.deepEqual(first.moves[first.moves.length - 1], [-444, 637]);
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 485]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 263]);

  first.unload();
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 832]);
  assert.deepEqual(third.moves[third.moves.length - 1], [-444, 610]);
  third.unload();
  assert.deepEqual(second.moves[second.moves.length - 1], [-444, 832]);
  second.unload();
  assert.deepEqual(removed, [first.window, third.window, second.window]);
  assert.equal(mainClose.size, 0);

  global.Services.ww.openWindow = () => { throw Error('Window watcher failed'); };
  const fallbackHost = createIndexProgressHost();
  assert.equal((fallbackHost.window as any).openDialog(URI, '', ''), fallback.window);
  fallback.load();
  assert.equal(fallbackHost.reposition(), false);
  assert.equal(fallback.attributes.has('customtitlebar'), true);
  fallback.unload();
});
