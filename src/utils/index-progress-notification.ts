import { getString } from './locale';
import { Logger } from './logger';
import { getZotero } from './zotero-helper';

declare const Services: any;

const log = new Logger('IndexProgressNotification');
const XHTML = 'http://www.w3.org/1999/xhtml';
const SVG = 'http://www.w3.org/2000/svg';
const ALERT_FEATURES = 'chrome,dialog=yes,alert=yes,titlebar=no,alwaysontop=yes,resizable=no';
const RIGHT_MARGIN = 24;
const BOTTOM_MARGIN = 28;
const WINDOW_GAP = 12;
const MINIMUM_INDEX_ALERT_WIDTH = 320;

type WorkArea = { left: number; top: number; width: number; height: number };
type ProgressChromeWindow = Window & { sizeToContent(): void };
type DesktopPopup = { window: Window; workArea: WorkArea; moveTo: Window['moveTo'] };
const desktopPopups = new Set<DesktopPopup>();

function getWorkArea(screen: Screen & { availLeft?: number; availTop?: number }): WorkArea {
  return {
    left: screen.availLeft ?? 0,
    top: screen.availTop ?? 0,
    width: screen.availWidth,
    height: screen.availHeight,
  };
}

function placePopups(area: WorkArea): void {
  let bottom = area.top + area.height - BOTTOM_MARGIN;
  for (const popup of desktopPopups) {
    if (popup.window.closed || popup.workArea.left !== area.left || popup.workArea.top !== area.top) continue;
    const win = popup.window;
    const left = Math.max(area.left, area.left + area.width - win.outerWidth - RIGHT_MARGIN);
    const top = Math.max(area.top, bottom - win.outerHeight);
    // Use the original method; Zotero's own position requests are routed here.
    popup.moveTo(left, top);
    bottom = top - WINDOW_GAP;
  }
}

/** Supply Zotero.ProgressWindow with an ownerless alert for this instance only. */
export function createIndexProgressHost() {
  const zotero = getZotero();
  const main: (Window & { openDialog: (...args: any[]) => Window }) | null = zotero?.getMainWindow?.();
  let popup: DesktopPopup | undefined;
  let opened: Window | undefined;
  let initialized: Promise<void> | undefined;
  let onMainClose: EventListener | undefined;

  const window = main?.openDialog ? {
    openDialog(uri: string, name: string, features: string): Window {
      const area = getWorkArea(main.screen);
      let win: ProgressChromeWindow;
      let independent = false;
      try {
        const left = Math.max(area.left, area.left + area.width - 460);
        const top = Math.max(area.top, area.top + area.height - 175);
        win = Services.ww.openWindow(null, uri, '_blank', `${ALERT_FEATURES},left=${left},top=${top}`, null);
        independent = true;
      } catch (error) {
        log.warn(`Could not open an independent indexing notification: ${error}`);
        win = main.openDialog(uri, name, features) as ProgressChromeWindow;
      }
      opened = win;
      initialized = new Promise<void>(resolve => {
        win.addEventListener('load', () => {
          const doc = win.document;
          if (doc.documentURI !== uri) return;
          doc.documentElement.setAttribute('data-zotseek-index-notification', '');
          if (independent) {
            // Zotero loads its custom title bar before this event. On Windows the
            // custom frame is thick even though the alert has no native title bar.
            if (zotero.isWin) {
              doc.documentElement.removeAttribute('customtitlebar');
              // Zotero's 300 px default can retain the pre-load dialog width
              // after the frame changes. Force a new content-driven width.
              const width = Math.min(MINIMUM_INDEX_ALERT_WIDTH, area.width - 2 * RIGHT_MARGIN);
              if (width > 0) doc.documentElement.style.minWidth = `${width}px`;
            }
            popup = { window: win, workArea: area, moveTo: win.moveTo.bind(win) };
            desktopPopups.add(popup);
            win.moveTo = () => placePopups(area);
            placePopups(area);
          }
          win.addEventListener('unload', event => {
            if (event.target !== doc) return;
            // A direct OS close bypasses ProgressWindow.close().
            zotero.ProgressWindowSet?.remove?.(win);
            if (onMainClose) main.removeEventListener('close', onMainClose);
            if (popup) {
              desktopPopups.delete(popup);
              popup = undefined;
              placePopups(area);
            }
          });
          // Refit after the native load handler has populated the rows and
          // Gecko has switched to the thinner frame. Otherwise short alerts
          // can keep the initial right-hand gutter until their content changes.
          win.setTimeout(() => {
            if (popup && !win.closed) {
              win.sizeToContent();
              placePopups(area);
            }
            resolve();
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
    reposition(): boolean {
      if (!popup) return false;
      placePopups(popup.workArea);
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
