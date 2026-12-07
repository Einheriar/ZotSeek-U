import type { IndexActivityScope } from '../core/index-activity';
import { getString } from '../utils/locale';

type LegacyScopeLabels = {
  personal: string;
  all: string;
  items: string;
  collection: readonly string[];
  collections: string;
};

// Frozen display strings written by the old activity logger. Keep this table independent
// of the current translations. The old "your libraries" label covered two possible scopes.
const LEGACY_LABELS: Record<string, LegacyScopeLabels> = {
  'en-US': {
    personal: 'your personal library', all: 'all your libraries (personal + groups)', items: 'the selected-items scope',
    collection: ['the "{name}" collection', 'The collection “{name}”'], collections: '{count} selected collections',
  },
  de: {
    personal: 'Ihre persönliche Bibliothek', all: 'alle Ihre Bibliotheken (persönlich + Gruppen)',
    items: 'der Bereich der ausgewählten Einträge', collection: ['die Sammlung „{name}“', 'der Sammlung „{name}“'],
    collections: '{count} ausgewählte Sammlungen',
  },
  'es-ES': {
    personal: 'tu biblioteca personal', all: 'todas tus bibliotecas (personales y de grupos)',
    items: 'el alcance de elementos seleccionados', collection: ['la colección «{name}»'],
    collections: '{count} colecciones seleccionadas',
  },
  'fr-FR': {
    personal: 'votre bibliothèque personnelle', all: 'toutes vos bibliothèques (personnelle + groupes)',
    items: 'la portée des éléments sélectionnés', collection: ['la collection « {name} »'],
    collections: 'les {count} collections sélectionnées',
  },
  'ja-JP': {
    personal: '個人ライブラリ', all: 'すべてのライブラリ（個人 + グループ）', items: '選択項目の範囲',
    collection: ['「{name}」コレクション'], collections: '選択した{count}件のコレクション',
  },
  'ko-KR': {
    personal: '개인 라이브러리', all: '모든 라이브러리 (개인 + 그룹)', items: '선택 항목 범위',
    collection: ['‘{name}’ 컬렉션'], collections: '선택한 컬렉션 {count}개',
  },
  'ru-RU': {
    personal: 'вашей личной библиотеки', all: 'всех ваших библиотек (личных и групповых)', items: 'области выбранных элементов',
    collection: ['коллекции «{name}»'], collections: 'выбранных коллекций: {count}',
  },
  'th-TH': {
    personal: 'ไลบรารีส่วนตัวของคุณ', all: 'ไลบรารีทั้งหมดของคุณ (ส่วนตัว + กลุ่ม)', items: 'ขอบเขตรายการที่เลือก',
    collection: ['คอลเลกชัน “{name}”'], collections: 'คอลเลกชันที่เลือก {count} คอลเลกชัน',
  },
  'zh-CN': {
    personal: '您的个人文献库', all: '您的所有文献库（个人 + 群组）', items: '所选条目范围',
    collection: ['「{name}」合集', '「{name}」'], collections: '选定的 {count} 个合集',
  },
  'zh-TW': {
    personal: '您的個人文獻庫', all: '您的所有文獻庫（個人 + 群組）', items: '所選項目範圍',
    collection: ['「{name}」合集', '「{name}」'], collections: '所選的 {count} 個分類',
  },
};

function extractLegacyArgument(label: string, pattern: string, argument: string): string | undefined {
  const [prefix, suffix] = pattern.split(argument);
  if (!label.startsWith(prefix) || !label.endsWith(suffix) || label.length <= prefix.length + suffix.length) return;
  const value = label.slice(prefix.length, label.length - suffix.length);
  // Fluent may have isolated the placeable, but leave any controls inside the original name alone.
  return value.startsWith('\u2068') && value.endsWith('\u2069') ? value.slice(1, -1) : value;
}

function positiveCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function recognizeLegacyScope(label: string): IndexActivityScope | undefined {
  for (const [locale, legacy] of Object.entries(LEGACY_LABELS)) {
    if (label === legacy.personal) return { type: 'user-library' };
    if (label === legacy.all) return { type: 'all-libraries' };
    if (label === legacy.items) return { type: 'items' };
    for (const pattern of legacy.collection) {
      const name = extractLegacyArgument(label, pattern, '{name}');
      if (name?.trim() && name !== '?') return { type: 'collection', name };
    }
    const formattedCount = extractLegacyArgument(label, legacy.collections, '{count}');
    if (formattedCount === undefined) continue;
    const count = Number(formattedCount.replace(/[.,\s\u00a0\u202f]/g, ''));
    if (positiveCount(count) && (formattedCount === String(count) ||
        formattedCount === new Intl.NumberFormat(locale).format(count))) return { type: 'collections', count };
  }
}

/** Format structured records and recognize older display text only at the history UI boundary. */
export function formatIndexActivityScope(original: string, details?: unknown, format = getString): string {
  const scope = details === undefined ? recognizeLegacyScope(original) : details;
  if (!scope || typeof scope !== 'object' || !('type' in scope)) return original;
  switch (scope.type) {
    case 'user-library': return format('indexing-activityScopeUser');
    case 'all-libraries': return format('indexing-activityScopeAll');
    case 'library': return format('indexing-activityScopeLibrary');
    case 'items': return format('indexing-activityScopeItems');
    case 'collection':
      if (!('name' in scope) || scope.name === undefined || scope.name === '') return format('indexing-activityScopeCollection');
      return typeof scope.name === 'string' ? format('indexing-activityScopeNamedCollection', { name: scope.name }) : original;
    case 'collections':
      return 'count' in scope && positiveCount(scope.count)
        ? format('indexing-activityScopeCollections', { count: scope.count }) : original;
    default: return original;
  }
}
