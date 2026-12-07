import { getString } from './locale';
import { Logger } from './logger';
import { getZotero } from './zotero-helper';

declare const Services: any;
declare const Components: any;

const log = new Logger('IndexProgressNotification');
const XHTML = 'http://www.w3.org/1999/xhtml';
const SVG = 'http://www.w3.org/2000/svg';
const ALERT_FEATURES = 'chrome,dialog=yes,alert=yes,titlebar=no,alwaysontop=yes,resizable=no';
const RIGHT_MARGIN = 24;
const BOTTOM_MARGIN = 28;
const WINDOW_GAP = 12;
const MINIMUM_INDEX_ALERT_WIDTH = 320;
const REFLOW_DURATION_MS = 150;
const REFLOW_FRAME_MS = 16;

type WorkArea = { left: number; top: number; width: number; height: number };
type ProgressChromeWindow = Window & { sizeToContent(): void };
type NativeWindow = { visibility: boolean };
type DesktopPopup = {
  window: ProgressChromeWindow;
  workArea: WorkArea;
  moveTo: Window['moveTo'];
  setVisible: (visible: boolean) => void;
  close: () => void;
  ready: boolean;
  readonly visible: boolean;
};
const desktopPopups = new Set<DesktopPopup>();
const reflowAnimations = new Map<string, () => void>();

function getWorkArea(screen: Screen & { availLeft?: number; availTop?: number }): WorkArea {
  return {
    left: screen.availLeft ?? 0,
    top: screen.availTop ?? 0,
    width: screen.availWidth,
    height: screen.availHeight,
  };
}

function placePopups(area: WorkArea, animateAfterClose?: Window): void {
  const screen = `${area.left},${area.top}`;
  reflowAnimations.get(screen)?.();
  reflowAnimations.delete(screen);
  const popups = [...desktopPopups].filter(popup => !popup.window.closed &&
    popup.workArea.left === area.left && popup.workArea.top === area.top);
  let bottom = area.top + area.height - BOTTOM_MARGIN;
  const positions = new Map<DesktopPopup, { left: number; top: number }>();
  for (const popup of popups) {
    if (!popup.ready) break;
    const win = popup.window;
    const top = bottom - win.outerHeight;
    // Keep a prefix of the queue visible so a smaller, newer alert cannot jump ahead.
    if (top < area.top) break;
    const left = Math.max(area.left, area.left + area.width - win.outerWidth - RIGHT_MARGIN);
    positions.set(popup, { left, top });
    bottom = top - WINDOW_GAP;
  }
  for (const popup of popups) {
    if (!positions.has(popup)) popup.setVisible(false);
  }
  if (animateAfterClose && !animateAfterClose.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const shown = [...positions].filter(([popup]) => popup.visible);
    const paths = shown.map(([popup, target]) => ({ popup, ...target, start: popup.window.screenY }));
    // The same easing is used for every window. Disjoint start and end stacks
    // stay disjoint throughout the slide. An arriving window waits off-screen.
    const canSlide = paths.every(({ popup, left, top, start }, index) => left === popup.window.screenX &&
      top >= start && (index === 0 || start + popup.window.outerHeight <= paths[index - 1].start));
    if (canSlide && paths.some(({ top, start }) => top > start)) {
      const started = animateAfterClose.performance.now();
      let frame: number;
      const step = () => {
        const fraction = Math.min(1, (animateAfterClose.performance.now() - started) / REFLOW_DURATION_MS);
        if (fraction >= 1) {
          placePopups(area);
          return;
        }
        const eased = 1 - (1 - fraction) ** 3;
        for (const { popup, left, top, start } of paths) {
          const y = Math.round(start + (top - start) * eased);
          if (!popup.window.closed && y !== popup.window.screenY) popup.moveTo(left, y);
        }
        frame = animateAfterClose.setTimeout(step, REFLOW_FRAME_MS);
      };
      frame = animateAfterClose.setTimeout(step, REFLOW_FRAME_MS);
      reflowAnimations.set(screen, () => animateAfterClose.clearTimeout(frame));
      return;
    }
  }
  // Move up from the top and down from the bottom, leaving room for each move.
  for (const [popup, { left, top }] of [...positions].reverse()) {
    if (top < popup.window.screenY) popup.moveTo(left, top);
  }
  for (const [popup, { left, top }] of positions) {
    if (popup.window.screenX !== left || popup.window.screenY !== top) popup.moveTo(left, top);
    popup.setVisible(true);
  }
}

export function closeDesktopNotifications(): void {
  for (const cancel of reflowAnimations.values()) cancel();
  reflowAnimations.clear();
  const popups = [...desktopPopups];
  desktopPopups.clear();
  for (const popup of popups) popup.close();
}

function openHiddenAlert(uri: string, area: WorkArea): [ProgressChromeWindow, NativeWindow] {
  const { classes, interfaces } = Components;
  try {
    const shell = classes['@mozilla.org/appshell/appShellService;1'].getService(interfaces.nsIAppShellService);
    const chrome = interfaces.nsIWebBrowserChrome;
    // The window watcher schedules the widget to show on load. Start hidden so
    // Gecko can measure the full notification before it occupies any desktop space.
    const alert = shell.createTopLevelWindow(null, Services.io.newURI(uri),
      chrome.CHROME_OPENAS_CHROME | chrome.CHROME_OPENAS_DIALOG | chrome.CHROME_ALERT | chrome.CHROME_ALWAYS_ON_TOP,
      shell.SIZE_TO_CONTENT, shell.SIZE_TO_CONTENT);
    const win = alert.docShell.domWindow as ProgressChromeWindow;
    win.moveTo(area.left, area.top);
    return [win, alert.QueryInterface(interfaces.nsIBaseWindow)];
  } catch (error) {
    log.warn(`Could not create an initially hidden alert: ${error}`);
    const win = Services.ww.openWindow(null, uri, '_blank', ALERT_FEATURES, null);
    const nativeWindow = win.docShell.treeOwner.QueryInterface(interfaces.nsIBaseWindow);
    // Cancel the watcher's show-on-load before returning to the event loop.
    nativeWindow.visibility = false;
    win.moveTo(area.left, area.top);
    return [win, nativeWindow];
  }
}

/** Supply Zotero.ProgressWindow with an ownerless alert without changing its content or actions. */
export function createIndexProgressHost() {
  const zotero = getZotero();
  const main: (Window & { openDialog: (...args: any[]) => Window }) | null = zotero?.getMainWindow?.();
  let popup: DesktopPopup | undefined;
  let opened: Window | undefined;
  let initialized: Promise<void> | undefined;
  let onMainClose: EventListener | undefined;
  let visible = false;
  let hovering = false;
  let mouseWasOver = false;
  let remaining: number | undefined;
  let started = 0;
  let timer: number | undefined;
  let close = () => opened?.close();
  let cleanup: (() => void) | undefined;

  const pauseTimer = () => {
    if (timer === undefined || remaining === undefined) return;
    main?.clearTimeout(timer);
    remaining = Math.max(0, remaining - (Date.now() - started));
    timer = undefined;
  };
  const resumeTimer = () => {
    if (!visible || hovering || remaining === undefined || timer !== undefined) return;
    started = Date.now();
    timer = main?.setTimeout(() => close(), remaining);
  };

  const window = main?.openDialog ? {
    openDialog(uri: string, name: string, features: string): Window {
      const area = getWorkArea(main.screen);
      let win: ProgressChromeWindow;
      let nativeWindow: NativeWindow | undefined;
      try {
        [win, nativeWindow] = openHiddenAlert(uri, area);
      } catch (error) {
        log.warn(`Could not open an independent indexing notification: ${error}`);
        win = main.openDialog(uri, name, features) as ProgressChromeWindow;
      }
      opened = win;
      if (nativeWindow) {
        const widget = nativeWindow;
        // Register before load so simultaneous creates keep their call order.
        popup = {
          window: win, workArea: area, moveTo: win.moveTo.bind(win), ready: false,
          get visible() { return visible; },
          close: () => close(),
          setVisible(next) {
            if (next === visible) return;
            visible = next;
            if (!next) {
              hovering = false;
              pauseTimer();
            }
            widget.visibility = next;
            win.document.documentElement.toggleAttribute('data-zotseek-notification-visible', next);
            if (next) resumeTimer();
          },
        };
        desktopPopups.add(popup);
      }
      cleanup = () => {
        cleanup = undefined;
        pauseTimer();
        remaining = undefined;
        const wasVisible = visible;
        visible = false;
        // A direct OS close bypasses ProgressWindow.close().
        zotero.ProgressWindowSet?.remove?.(win);
        if (onMainClose) main.removeEventListener('close', onMainClose);
        if (popup) {
          desktopPopups.delete(popup);
          popup = undefined;
          placePopups(area, wasVisible && !main.closed ? main : undefined);
        }
      };
      initialized = new Promise<void>(resolve => {
        win.addEventListener('load', () => {
          const doc = win.document;
          if (doc.documentURI !== uri) return;
          doc.documentElement.setAttribute('data-zotseek-index-notification', '');
          if (popup) {
            // Zotero loads its custom title bar before this event. On Windows the
            // custom frame is thick even though the alert has no native title bar.
            if (zotero.isWin) {
              doc.documentElement.removeAttribute('customtitlebar');
              // Zotero's 300 px default can retain the pre-load dialog width
              // after the frame changes. Force a new content-driven width.
              const width = Math.min(MINIMUM_INDEX_ALERT_WIDTH, area.width - 2 * RIGHT_MARGIN);
              if (width > 0) doc.documentElement.style.minWidth = `${width}px`;
            }
            const box = doc.getElementById('zotero-progress-text-box');
            if (box) {
              box.style.maxHeight = `${Math.max(1, area.height - BOTTOM_MARGIN - 56)}px`;
              box.style.overflowY = 'auto';
            }
            win.moveTo = () => { if (popup?.ready) placePopups(area); };
            win.addEventListener('resize', () => { if (popup?.ready) placePopups(area); });
            win.addEventListener('mouseover', () => {
              hovering = mouseWasOver = true;
              pauseTimer();
            });
            win.addEventListener('mouseout', event => {
              const { screenX, screenY } = event;
              if (screenX >= win.screenX && screenX < win.screenX + win.outerWidth &&
                  screenY >= win.screenY && screenY < win.screenY + win.outerHeight) return;
              hovering = false;
              resumeTimer();
            });
          }
          win.addEventListener('unload', event => {
            if (event.target === doc) cleanup?.();
          });
          // Refit after the native load handler has populated the rows and
          // Gecko has switched to the thinner frame.
          main.setTimeout(() => {
            if (popup && !win.closed) win.sizeToContent();
            resolve();
            // Let custom rows render before considering the popup for display.
            void Promise.resolve().then(() => {
              if (!popup || win.closed) return;
              popup.ready = true;
              placePopups(area);
            });
          }, 0);
        }, { once: true });
      });
      return win;
    },
    addEventListener(type: string, listener: EventListener): void {
      onMainClose = listener;
      main.addEventListener(type, listener, { once: true });
    },
  } as unknown as Window : undefined;

  return {
    window,
    manage<T extends { startCloseTimer: (ms?: number, requireMouseOver?: boolean) => void; close: () => void }>(progress: T): T {
      if (!window) return progress;
      const nativeTimer = progress.startCloseTimer.bind(progress);
      const nativeClose = progress.close.bind(progress);
      close = () => progress.close();
      progress.startCloseTimer = (ms = 2500, requireMouseOver = false) => {
        if (!popup) {
          nativeTimer(ms, requireMouseOver);
          return;
        }
        if (requireMouseOver && !mouseWasOver) return;
        pauseTimer();
        remaining = ms;
        resumeTimer();
      };
      progress.close = () => {
        pauseTimer();
        remaining = undefined;
        nativeClose();
        // A close before the native document loads may not dispatch our unload handler.
        if (popup && !popup.ready) cleanup?.();
      };
      return progress;
    },
    reposition(): boolean {
      if (!popup) return false;
      if (popup.ready) placePopups(popup.workArea);
      return true;
    },
    afterLoad(callback: (win: Window) => void): void {
      if (!initialized) return;
      void initialized.then(() => {
        if (opened && !opened.closed) callback(opened);
      }).catch(error => log.warn(`Could not render indexing notification: ${error}`));
    },
  };
}

export type IndexProgressHost = ReturnType<typeof createIndexProgressHost>;

export function createDesktopProgressWindow(closeOnClick = true, host = createIndexProgressHost()): any {
  const { ProgressWindow } = getZotero();
  return host.manage(new ProgressWindow({ closeOnClick, window: host.window }));
}

const WARNING_STYLE = `
  .zotseek-index-warning { margin-top: 8px; }
  .zotseek-index-warning-card {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr);
    gap: 9px;
    width: 100%;
    box-sizing: border-box;
    padding: 9px 11px;
    border-radius: 6px;
    background: #fff2c9;
    color: #654400;
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.45;
  }
  .zotseek-index-warning-card svg { margin-top: 2px; }
  .zotseek-index-warning-title { font-weight: 700; }
  .zotseek-index-warning-detail { margin-top: 2px; }
  .zotseek-index-warning-advice { margin-top: 3px; }
  .zotseek-index-action { margin-top: 8px; align-self: start; }
  @media (prefers-color-scheme: dark) {
    .zotseek-index-warning-card { background: #392f20; color: #ffd58e; }
  }
`;

/** Render only this native row, even when its creation was deferred until load. */
export function addIndexTruncationWarning(
  progress: any,
  host: IndexProgressHost,
  count: number,
  onRendered?: () => void,
  canRaiseLimit = false,
): void {
  addIndexWarning(progress, host, getString('indexing-truncationTitle'),
    getString('indexing-truncationDetail', { count }), onRendered,
    canRaiseLimit ? getString('indexing-truncationAdvice') : undefined);
}

export function addIndexWarning(
  progress: any,
  host: IndexProgressHost,
  title: string,
  detail: string,
  onRendered?: () => void,
  advice?: string,
): void {
  const warning = new progress.ItemProgress('', `${title} · ${detail}`);
  warning.setProgress(100);
  host.afterLoad(win => {
    const row = warning._hbox as Element | undefined;
    if (!row || row.ownerDocument !== win.document) return;
    const doc = win.document;
    const html = (tag: string) => doc.createElementNS(XHTML, tag) as HTMLElement;
    if (!doc.getElementById('zotseek-index-warning-style')) {
      const style = html('style');
      style.id = 'zotseek-index-warning-style';
      style.textContent = WARNING_STYLE;
      doc.documentElement.append(style);
    }

    const card = html('div');
    card.className = 'zotseek-index-warning-card';
    const icon = doc.createElementNS(SVG, 'svg');
    icon.setAttribute('width', '16');
    icon.setAttribute('height', '16');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    const path = doc.createElementNS(SVG, 'path');
    path.setAttribute('d', 'M10.2 3.9 2.5 17.7A1.9 1.9 0 0 0 4.2 20.5h15.6a1.9 1.9 0 0 0 1.7-2.8L13.8 3.9a2.1 2.1 0 0 0-3.6 0ZM12 9v4m0 3h.01');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.9');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    icon.append(path);

    const text = html('div');
    const label = html('div');
    label.className = 'zotseek-index-warning-title';
    label.textContent = title;
    const body = html('div');
    body.className = 'zotseek-index-warning-detail';
    body.textContent = detail;
    text.append(label, body);
    if (advice) {
      const hint = html('div');
      hint.className = 'zotseek-index-warning-advice';
      hint.textContent = advice;
      text.append(hint);
    }
    card.append(icon, text);
    row.classList.add('zotseek-index-warning');
    row.replaceChildren(card);

    const minWidth = Math.max(0, Math.min(416, win.screen.availWidth - 2 * RIGHT_MARGIN));
    doc.documentElement.style.minWidth = `${minWidth}px`;
    (win as ProgressChromeWindow).sizeToContent();
    if (onRendered) onRendered();
    else host.reposition();
  });
}

export function addIndexNotificationAction(
  progress: any, host: IndexProgressHost, label: string, action: () => void, onRendered: () => void,
): void {
  const item = new progress.ItemProgress('', label);
  item.setProgress(100);
  host.afterLoad(win => {
    const row = item._hbox as Element | undefined;
    if (!row || row.ownerDocument !== win.document) return;
    const button = win.document.createElementNS(XHTML, 'button') as HTMLButtonElement;
    button.type = 'button';
    button.className = 'zotseek-index-action';
    button.textContent = label;
    button.addEventListener('click', action);
    row.replaceChildren(button);
    onRendered();
  });
}
