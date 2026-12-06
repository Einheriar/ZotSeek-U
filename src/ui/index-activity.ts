import { readIndexActivity } from '../core/index-activity';
import { localItemIDFromIdentity } from '../core/identity-resolver';
import { getString } from '../utils/locale';
import { getZotero } from '../utils/zotero-helper';

const XHTML = 'http://www.w3.org/1999/xhtml';

/** Open an activity window owned by Zotero, even if called from an ownerless alert. */
export function openIndexActivity(taskID?: string): void {
  const zotero = getZotero();
  const main = zotero?.getMainWindow?.();
  const win = main?.openDialog('chrome://zotseek/content/indexActivity.xhtml',
    '_blank', 'chrome,centerscreen,resizable=yes') as Window | undefined;
  win?.addEventListener('load', () => {
    const doc = win.document;
    doc.title = getString('indexing-activityTitle');
    const root = doc.getElementById('zotseek-index-activity');
    if (!root) return;
    const node = (tag: string, value?: string) => {
      const el = doc.createElementNS(XHTML, tag);
      if (value !== undefined) el.textContent = value;
      return el;
    };
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    void readIndexActivity().then(tasks => {
      if (win.closed) return;
      if (!tasks.length) root.append(node('p', getString('indexing-activityEmpty')));
      for (const task of tasks) {
        const section = node('details');
        section.dataset.taskId = task.id;
        const failed = task.items.filter(item => item.reason).length;
        const title = getString('indexing-activityTask', {
          date: date.format(new Date(task.startedAt)),
          type: getString('indexing-activityKind-' + task.kind),
          scope: task.scope,
        });
        section.append(node('summary', title));
        section.append(node('p', getString('indexing-activityCounts', {
          checked: task.checked, saved: task.items.length - failed, failed, removed: task.removed,
        })));
        if (task.paused || task.interrupted) {
          section.append(node('p', getString(task.paused ? 'indexing-paused' : 'indexing-activityInterrupted')));
        }
        const list = node('ul');
        for (const item of task.items) {
          const row = node('li');
          if (item.reason) row.setAttribute('data-index-failed', '');
          const status = getString(item.reason ? 'indexing-failure-' + item.reason : 'indexing-activitySaved');
          const itemID = localItemIDFromIdentity(item);
          const liveItem = itemID === null ? null : zotero.Items.get(itemID);
          if (liveItem && !liveItem.deleted && !liveItem.inTrash) {
            const link = node('a', item.title);
            link.setAttribute('href', '#');
            link.addEventListener('click', event => {
              event.preventDefault();
              const id = localItemIDFromIdentity(item);
              if (id === null || zotero.Items.get(id)?.deleted) return;
              main.focus();
              void main.ZoteroPane.selectItem(id);
            });
            row.append(link);
          } else row.append(item.title);
          row.append(' · ' + status);
          list.append(row);
        }
        section.append(list);
        root.append(section);
        if (task.id === taskID) {
          section.setAttribute('open', '');
          section.scrollIntoView({ block: 'start' });
        }
      }
    }).catch(error => {
      zotero.logError?.(error);
      if (!win.closed) root.append(node('p', getString('indexing-activityReadError')));
    });
  }, { once: true });
}
