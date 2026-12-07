import { readIndexActivity } from '../core/index-activity';
import { getString } from '../utils/locale';
import { getZotero } from '../utils/zotero-helper';
import { formatIndexActivityScope } from './index-activity-scope';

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
    const node = (tag: string, value?: string, className?: string) => {
      const el = doc.createElementNS(XHTML, tag);
      if (value !== undefined) el.textContent = value;
      if (className) el.setAttribute('class', className);
      return el;
    };
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    const number = new Intl.NumberFormat();
    void readIndexActivity().then(({ tasks, partial }) => {
      if (win.closed) return;
      if (partial) root.append(node('p', getString('indexing-activityPartialHistory'), 'activity-warning'));
      else if (!tasks.length) root.append(node('p', getString('indexing-activityEmpty')));
      for (const task of tasks) {
        const section = node('details');
        section.dataset.taskId = task.id;
        const failed = task.summary?.failed ?? task.items.filter(item => item.reason).length;
        const truncated = task.items.filter(item => !item.reason && item.truncated).length;
        const status = task.paused ? 'Paused' : task.interrupted ? 'Interrupted' : failed ? 'Issues'
          : task.summary && task.summary.new + task.summary.updated + task.removed === 0 ? 'Unchanged' : 'Completed';
        const heading = node('summary');
        const labels = node('span', undefined, 'activity-labels');
        const scope = formatIndexActivityScope(task.scope, task.scopeDetails);
        labels.append(node('strong', getString('indexing-activityKind-' + task.kind)),
          node('span', `${date.format(new Date(task.startedAt))} · ${scope}`, 'activity-context'));
        const state = node('span', getString('indexing-activityStatus' + status, { count: failed }), 'activity-status');
        state.dataset.state = status;
        heading.append(labels, state);
        section.append(heading);
        // A library rebuild can contain thousands of items. Materialize its
        // rows only when the user opens that task.
        let rendered = false;
        const renderDetails = () => {
          if (rendered) return;
          rendered = true;
          const detail = node('div', undefined, 'activity-detail');
          if (task.summary) {
            const stats = node('dl', undefined, 'activity-counts');
            const counters = [['Checked', task.checked], ['New', task.summary.new], ['Updated', task.summary.updated],
              ['Unchanged', task.summary.unchanged], ['Failed', failed], ['Removed', task.removed]] as const;
            for (const [name, value] of counters) {
              const pair = node('div');
              pair.append(node('dt', getString('indexing-activityCount' + name)), node('dd', number.format(value)));
              stats.append(pair);
            }
            detail.append(stats);
          } else {
            detail.append(node('p', getString('indexing-activityCounts', {
              checked: task.checked, saved: task.items.length - failed, failed, removed: task.removed,
            }), 'activity-counts'));
          }
          if (truncated) detail.append(node('p', getString('indexing-truncationDetail', { count: truncated }), 'activity-warning'));
          if (task.paused) detail.append(node('p', getString('indexing-paused'), 'activity-note'));
          if (task.items.length) {
            const list = node('ul', undefined, 'activity-items');
            for (const item of task.items) {
              const row = node('li');
              const key = item.reason ? 'indexing-failure-' + item.reason : item.truncated ? 'indexing-truncationTitle'
                : item.outcome === 'new' ? 'indexing-activityItemNew' : item.outcome === 'updated' ? 'indexing-activityItemUpdated'
                : 'indexing-activitySaved';
              row.append(node('span', item.title), node('span', getString(key),
                item.reason || item.truncated ? 'activity-item-warning' : 'activity-item-saved'));
              list.append(row);
            }
            detail.append(list);
          }
          section.append(detail);
        };
        section.addEventListener('toggle', () => {
          if (section.hasAttribute('open')) renderDetails();
        });
        root.append(section);
        if (task.id === taskID) {
          renderDetails();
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
