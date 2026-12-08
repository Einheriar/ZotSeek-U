/**
 * Preferences pane handler
 * Manages the preference window UI and interactions
 */

import { getZotero } from '../utils/zotero-helper';
import { getIndexingModeLabel, getString } from '../utils/locale';
import { createDesktopProgressWindow } from '../utils/index-progress-notification';
import {
  CanonicalIndexingMode,
  hasIndexingModeMismatch,
  isCanonicalIndexingMode,
  normalizeCurrentIndexingMode,
} from '../utils/indexing-mode';
import {
  MAX_CHUNKS_PER_PAPER_BOUNDS,
  MIN_SIMILARITY_PERCENT_BOUNDS,
  SEARCH_TOP_K_BOUNDS,
  normalizeMaxChunksPerPaper,
  normalizeMinSimilarityPercent,
  normalizeSearchTopK,
  parseIntegerPreferenceInput,
  type IntegerPreferenceBounds,
} from '../utils/numeric-preferences';
import { autoIndexManager } from '../core/auto-index-manager';
import {
  getAllModels,
  getActiveModelId,
  getActiveModelSelectionId,
  getModel,
  CLOUD_SLOT_SELECTION_ID,
  DEFAULT_MODEL_ID,
  SERVER_SLOT_SELECTION_ID,
  setActiveModelId,
} from '../core/model-registry';
import {
  ensureModelDownloaded,
  ensureModelInstallDir,
  getModelInstallDir,
  isModelOnDisk,
  removeModelFiles,
} from '../core/model-download';
import { vectorStoreSQLite } from '../core/vector-store-sqlite';
import { commitModelConfiguration } from '../core/model-index-guard';
import { embeddingPipeline } from '../core/embedding-pipeline';
import { resolveModelInputPolicy } from '../core/model-input-policy';
import {
  getLastServerModelConfigLoadResult,
  getServerModelConfigPath,
} from '../core/server-model-config';
import {
  revealFileLocation,
  revealServerModelConfigLocation,
  showServerModelConfigurationPromptIfNeeded,
} from './server-model-prompt';
import {
  getLocalModelMenuState,
  getModelDownloadPageUrl,
  openManualModelDownloadGuide,
  openModelDownloadChoicePrompt,
} from './model-download-prompt';
import {
  CLOUD_PROVIDER_OPTIONS,
  calculateCloudRecommendedChunkTokens,
  customEmbeddingEndpoint,
  getAuthorizedCustomEmbeddingEndpoint,
  getCloudModelSettings,
  getCloudProviderLabel,
  getProviderCatalogEntries,
  getProviderDefaultCatalogEntry,
  hasCurrentCloudConsent,
  isCloudAutoIndexAllowed,
  isCloudConnectionVerified,
  recordCurrentCloudConsent,
  resetCloudModelSettings,
  setCloudAutoIndexAllowed,
  setCloudConnectionVerified,
  setCloudModelSettings,
  setCloudProvider,
  type BailianRegion,
  type CloudModelSettings,
  type CloudProviderId,
} from '../core/cloud-model-config';
import { CloudEmbeddingClient } from '../core/cloud-embedding-client';
import { createCloudEmbeddingRequestAdapter } from '../core/cloud-embedding-adapter';
import {
  cloudCredentialStore,
  getCloudCredentialRevision,
  maskCloudApiKey,
} from '../core/cloud-credential-store';
import { promptForCloudApiKey, promptForCloudProvider } from './cloud-model-prompt';
import { openIndexConfirmationPrompt } from './index-config-change-prompt';
import { openIndexActivity } from './index-activity';
import { briefService } from '../core/brief-service';
import type { BriefPromptSlot } from '../core/brief-prompt-store';
import {
  type BriefModelSuggestion,
} from '../core/brief-model-discovery';
import { attachBriefModelAutocomplete, type BriefModelAutocomplete } from './brief-model-autocomplete';
import {
  BriefConnectionFeedback, briefConnectionContext, renderBriefConnectionStatus,
  type BriefConnectionPhase,
} from './brief-connection-feedback';

declare const Services: any;
declare const Zotero: any;

const CLOUD_PROVIDER_CONFIRMED_PREF = 'zotseek.cloud.providerConfirmed';

/** Re-entrancy guard: prevents two rapid model-change events from racing. */
let modelSwitchInProgress = false;

/** Prevent a slower credential read from repainting a newer provider selection. */
let cloudSettingsRenderGeneration = 0;
let briefModelSuggestions: BriefModelSuggestion[] = [];
let briefModelDiscoveryGeneration = 0;
let briefModelSuggestionProvider = '';
const briefModelAutocompletes = new WeakMap<Document, BriefModelAutocomplete>();
const briefConnectionFeedback = new WeakMap<Document, BriefConnectionFeedback>();
const briefConnectionTests = new WeakSet<Document>();
const briefSettingsRenderGenerations = new WeakMap<Document, number>();

/**
 * Returns true when the preferences document is still alive and usable.
 * Guards DOM touches after long awaits (e.g. after reindexForActiveModel
 * returns, the user may have closed the prefs window).
 */
function docAlive(doc: any): boolean {
  try { return !!doc && !!doc.getElementById; } catch { return false; }
}

function setCloudStatus(doc: any, message: string): void {
  const status = doc.getElementById('zotseek-cloud-status');
  if (status) status.textContent = message;
}

/**
 * Bind a Cloud probe to the exact non-secret contract it tested.  A probe can
 * finish after the user changed the provider, region, model, or endpoint; in
 * that case its result must not certify the newer configuration.
 */
function cloudConnectionFingerprint(settings: CloudModelSettings): string {
  return JSON.stringify({
    provider: settings.provider,
    baseUrl: settings.baseUrl,
    bailianRegion: settings.bailianRegion,
    modelName: settings.modelName,
    dimensions: settings.dimensions,
    maxInputTokens: settings.maxInputTokens,
    queryRole: settings.queryRole,
    documentRole: settings.documentRole,
    batchSize: settings.batchSize,
    customBaseUrl: settings.customBaseUrl,
  });
}

/**
 * Show/hide and enable/disable the cloud controls for the selected provider.
 * Built-in providers expose catalog values read-only; Bailian keeps its
 * editable advanced contract (Plan 45 behavior); only the Custom
 * (OpenAI-compatible) provider accepts a Base URL, model name, and dimensions.
 */
function applyCloudUiMode(doc: any, provider: CloudProviderId): void {
  const setDisplay = (id: string, visible: boolean) => {
    const element = doc.getElementById(id);
    if (element) element.style.display = visible ? 'contents' : 'none';
  };
  const isBailian = provider === 'alibaba-bailian';
  const isCustom = provider === 'custom-openai-compatible';
  setDisplay('zotseek-cloud-region-row', isBailian);
  setDisplay('zotseek-cloud-builtin-model-row', !isCustom);
  setDisplay('zotseek-cloud-custom-rows', isCustom);
  setDisplay('zotseek-cloud-dims-editable-row', isCustom);
  setDisplay('zotseek-cloud-dims-readonly-row', !isCustom);
  const enable = (id: string, enabled: boolean) => {
    const element = doc.getElementById(id) as HTMLInputElement | null;
    if (element) element.disabled = !enabled;
  };
  enable('zotseek-cloud-max-input-tokens', isBailian || isCustom);
  enable('zotseek-cloud-query-role', isBailian);
  enable('zotseek-cloud-document-role', isBailian);
  enable('zotseek-cloud-batch-size', isBailian || isCustom);
}

function populateBailianRegionOptions(doc: any): void {
  const select = doc.getElementById('zotseek-cloud-bailian-region') as HTMLSelectElement | null;
  if (!select || select.options.length > 0) return;
  const regions: Array<[BailianRegion, string]> = [
    ['cn', 'pref-cloudRegionCn'],
    ['intl', 'pref-cloudRegionIntl'],
  ];
  for (const [value, key] of regions) {
    const element = doc.createElementNS('http://www.w3.org/1999/xhtml', 'option');
    element.value = value;
    element.textContent = getString(key);
    select.appendChild(element);
  }
}

function populateCloudModelSelect(
  doc: any,
  provider: CloudProviderId,
  selectedModelName: string,
): void {
  const select = doc.getElementById('zotseek-cloud-model-select') as HTMLSelectElement | null;
  if (!select) return;
  select.replaceChildren();
  for (const entry of getProviderCatalogEntries(provider)) {
    const element = doc.createElementNS('http://www.w3.org/1999/xhtml', 'option');
    element.value = entry.modelName;
    element.textContent = `${entry.modelName} · ${entry.dimensions}d`;
    select.appendChild(element);
  }
  const entries = getProviderCatalogEntries(provider);
  const selected = entries.find(entry => entry.modelName === selectedModelName)
    || getProviderDefaultCatalogEntry(provider);
  if (selected) select.value = selected.modelName;
}

function populateCustomProviderInputs(doc: any, settings: CloudModelSettings): void {
  const baseUrl = doc.getElementById('zotseek-cloud-base-url') as HTMLInputElement | null;
  const model = doc.getElementById('zotseek-cloud-model') as HTMLInputElement | null;
  const dimensions = doc.getElementById('zotseek-cloud-dimensions') as HTMLInputElement | null;
  const maxInputTokens = doc.getElementById('zotseek-cloud-max-input-tokens') as HTMLInputElement | null;
  const batchSize = doc.getElementById('zotseek-cloud-batch-size') as HTMLInputElement | null;
  if (baseUrl) baseUrl.value = settings.customBaseUrl;
  if (model) model.value = settings.modelName;
  if (dimensions) dimensions.value = settings.configured ? String(settings.dimensions) : '';
  if (maxInputTokens) {
    maxInputTokens.value = settings.configured ? String(settings.maxInputTokens) : '';
  }
  if (batchSize) batchSize.value = String(settings.batchSize);
}

async function renderCloudSettings(doc: any): Promise<void> {
  const renderGeneration = ++cloudSettingsRenderGeneration;
  const settings = getCloudModelSettings();
  const provider = doc.getElementById('zotseek-cloud-provider') as HTMLSelectElement | null;
  if (provider) {
    if (provider.options.length === 0) {
      for (const option of CLOUD_PROVIDER_OPTIONS) {
        const element = doc.createElementNS('http://www.w3.org/1999/xhtml', 'option');
        element.value = option.id;
        element.textContent = option.label;
        provider.appendChild(element);
      }
    }
    provider.value = settings.provider;
  }
  populateBailianRegionOptions(doc);
  applyCloudUiMode(doc, settings.provider);
  const region = doc.getElementById('zotseek-cloud-bailian-region') as HTMLSelectElement | null;
  if (region) region.value = settings.bailianRegion;
  if (settings.provider !== 'custom-openai-compatible') {
    populateCloudModelSelect(doc, settings.provider, settings.configured ? settings.modelName : '');
  } else {
    populateCustomProviderInputs(doc, settings);
  }
  const model = doc.getElementById('zotseek-cloud-model') as HTMLInputElement | null;
  if (model) model.value = settings.modelName;
  const dimensions = doc.getElementById('zotseek-cloud-dimensions') as HTMLInputElement | null;
  if (dimensions) {
    dimensions.value = settings.provider === 'custom-openai-compatible' && !settings.configured
      ? ''
      : String(settings.dimensions);
  }
  const dimensionsReadonly = doc.getElementById('zotseek-cloud-dimensions-readonly') as HTMLInputElement | null;
  if (dimensionsReadonly) dimensionsReadonly.value = String(settings.dimensions);
  const maxInputTokens = doc.getElementById('zotseek-cloud-max-input-tokens') as HTMLInputElement | null;
  if (maxInputTokens) {
    maxInputTokens.value = settings.provider === 'custom-openai-compatible' && !settings.configured
      ? ''
      : String(settings.maxInputTokens);
  }
  const recommended = doc.getElementById('zotseek-cloud-recommended-chunk-tokens') as HTMLInputElement | null;
  if (recommended) {
    recommended.value = settings.provider === 'custom-openai-compatible' && !settings.configured
      ? ''
      : String(settings.recommendedChunkTokens);
  }
  const queryRole = doc.getElementById('zotseek-cloud-query-role') as HTMLInputElement | null;
  if (queryRole) queryRole.value = settings.queryRole;
  const documentRole = doc.getElementById('zotseek-cloud-document-role') as HTMLInputElement | null;
  if (documentRole) documentRole.value = settings.documentRole;
  const batchSize = doc.getElementById('zotseek-cloud-batch-size') as HTMLInputElement | null;
  if (batchSize) batchSize.value = String(settings.batchSize);
  const autoIndex = doc.getElementById('zotseek-cloud-auto-index') as any;
  if (autoIndex) autoIndex.checked = isCloudAutoIndexAllowed();
  const preview = doc.getElementById('zotseek-cloud-key-preview');
  if (preview) {
    try {
      const apiKey = await cloudCredentialStore.get(settings.provider);
      if (renderGeneration !== cloudSettingsRenderGeneration) return;
      preview.textContent = apiKey
        ? maskCloudApiKey(apiKey)
        : getString('pref-cloudApiKeyMissing');
    } catch (error: any) {
      if (renderGeneration !== cloudSettingsRenderGeneration) return;
      preview.textContent = getString('pref-cloudSecureStorageError', {
        error: error?.message || error,
      });
    }
  }
  if (renderGeneration !== cloudSettingsRenderGeneration) return;
  setCloudStatus(
    doc,
    !settings.configured
      ? getString('pref-cloudUnconfigured')
      : isCloudConnectionVerified(settings.provider)
        ? getString('pref-cloudConnectionVerified')
        : getString('pref-cloudConnectionNotVerified'),
  );
}

function saveCloudSettingsFromUI(doc: any): ReturnType<typeof getCloudModelSettings> | null {
  const providerSelect = doc.getElementById('zotseek-cloud-provider') as HTMLSelectElement | null;
  if (!providerSelect) return null;
  const provider = providerSelect.value as CloudProviderId;
  // A field blur can arrive while the provider select already has its new
  // value but before the change handler has rendered that provider's profile.
  if (provider !== getCloudModelSettings().provider) return null;
  const maxInputTokens = doc.getElementById('zotseek-cloud-max-input-tokens') as HTMLInputElement | null;
  const queryRole = doc.getElementById('zotseek-cloud-query-role') as HTMLInputElement | null;
  const documentRole = doc.getElementById('zotseek-cloud-document-role') as HTMLInputElement | null;
  const batchSize = doc.getElementById('zotseek-cloud-batch-size') as HTMLInputElement | null;
  try {
    let settings: CloudModelSettings;
    if (provider === 'alibaba-bailian') {
      const region = doc.getElementById('zotseek-cloud-bailian-region') as HTMLSelectElement | null;
      const modelSelect = doc.getElementById('zotseek-cloud-model-select') as HTMLSelectElement | null;
      if (!region || !modelSelect || !maxInputTokens || !queryRole || !documentRole || !batchSize) return null;
      const entry = getProviderCatalogEntries(provider).find(item => item.modelName === modelSelect.value)
        || getProviderDefaultCatalogEntry(provider)!;
      settings = setCloudModelSettings({
        provider,
        bailianRegion: region.value as BailianRegion,
        modelName: entry.modelName,
        dimensions: entry.dimensions,
        maxInputTokens: Number(maxInputTokens.value),
        queryRole: queryRole.value,
        documentRole: documentRole.value,
        batchSize: Number(batchSize.value),
      });
    } else if (provider === 'openai' || provider === 'google-gemini-api') {
      const modelSelect = doc.getElementById('zotseek-cloud-model-select') as HTMLSelectElement | null;
      if (!modelSelect) return null;
      const entry = getProviderCatalogEntries(provider).find(item => item.modelName === modelSelect.value)
        || getProviderDefaultCatalogEntry(provider)!;
      settings = setCloudModelSettings({
        provider,
        modelName: entry.modelName,
        dimensions: entry.dimensions,
      });
    } else {
      const baseUrl = doc.getElementById('zotseek-cloud-base-url') as HTMLInputElement | null;
      const model = doc.getElementById('zotseek-cloud-model') as HTMLInputElement | null;
      const dimensions = doc.getElementById('zotseek-cloud-dimensions') as HTMLInputElement | null;
      if (!baseUrl || !model || !dimensions || !maxInputTokens || !batchSize) return null;
      settings = setCloudModelSettings({
        provider,
        baseUrl: baseUrl.value,
        modelName: model.value,
        dimensions: Number(dimensions.value),
        maxInputTokens: Number(maxInputTokens.value),
        batchSize: Number(batchSize.value),
      });
    }
    const recommended = doc.getElementById('zotseek-cloud-recommended-chunk-tokens') as HTMLInputElement | null;
    if (recommended) recommended.value = String(settings.recommendedChunkTokens);
    const dimensionsReadonly = doc.getElementById('zotseek-cloud-dimensions-readonly') as HTMLInputElement | null;
    if (dimensionsReadonly) dimensionsReadonly.value = String(settings.dimensions);
    return settings;
  } catch (error: any) {
    setCloudStatus(doc, getString('pref-cloudInvalidConfig', { error: error?.message || error }));
    return null;
  }
}

async function promptAndSaveCloudApiKey(doc: any): Promise<boolean> {
  const settings = getCloudModelSettings();
  const { provider } = settings;
  const fingerprint = cloudConnectionFingerprint(settings);
  const window = doc.defaultView;
  const stillSelected = () => !!window && !window.closed &&
    cloudConnectionFingerprint(getCloudModelSettings()) === fingerprint;
  try {
    const previous = await cloudCredentialStore.get(provider);
    if (!stillSelected()) return false;
    const args = { provider: getCloudProviderLabel(provider) };
    const replacing = !!previous;
    const message = getString(replacing ? 'pref-cloudReplaceApiKeyMessage' : 'pref-cloudApiKeyPromptMessage', args);
    const apiKey = promptForCloudApiKey(
      Services.prompt,
      doc.defaultView || null,
      getString(replacing ? 'pref-cloudReplaceApiKeyTitle' : 'pref-cloudApiKeyPromptTitle'),
      replacing && briefService.isBusy()
        ? message + '\n\n' + getString('pref-cloudReplaceApiKeyStopsBrief')
        : message,
      { accept: getString('pref-cloudApiKeyAccept'), cancel: getString('indexing-confirmCancel') },
    );
    if (!apiKey || apiKey === previous || !stillSelected()) return false;
    await cloudCredentialStore.set(apiKey, provider);
    if (briefService.isBusy()) briefService.cancelAll();
    setCloudConnectionVerified(false, provider);
    await renderCloudSettings(doc);
    return true;
  } catch (error: any) {
    setCloudStatus(doc, getString('pref-cloudSecureStorageError', {
      error: error?.message || error,
    }));
    return false;
  }
}

function ensureCloudDisclosure(doc: any, settings: CloudModelSettings): boolean {
  const { provider } = settings;
  if (hasCurrentCloudConsent(provider, settings)) return true;
  const custom = provider === 'custom-openai-compatible';
  const endpoint = custom ? customEmbeddingEndpoint(settings.customBaseUrl) : '';
  const changed = custom && !!getAuthorizedCustomEmbeddingEndpoint();
  const title = getString(changed ? 'pref-cloudConsentNewEndpointTitle'
    : custom ? 'pref-cloudConsentCustomTitle' : 'pref-cloudConsentTitle');
  const message = custom
    ? getString(changed ? 'pref-cloudConsentNewEndpointMessage' : 'pref-cloudConsentCustomMessage', { endpoint })
    : getString('pref-cloudConsentMessage', { provider: getCloudProviderLabel(provider) });
  if (!openIndexConfirmationPrompt(
    Services.prompt, doc.defaultView || null, title, message,
    getString('pref-cloudConsentContinue'), getString('indexing-confirmCancel'),
  )) return false;
  if (cloudConnectionFingerprint(getCloudModelSettings()) !== cloudConnectionFingerprint(settings)) return false;
  recordCurrentCloudConsent(provider, settings);
  return true;
}

async function testCloudConnection(doc: any, confirmedSettings?: CloudModelSettings): Promise<boolean> {
  const settings = confirmedSettings ??
    await commitModelConfiguration(() => docAlive(doc) ? saveCloudSettingsFromUI(doc) : null);
  if (!settings) return false;
  if (!settings.configured) {
    setCloudStatus(doc, getString('pref-cloudUnconfigured'));
    return false;
  }
  if (settings.provider === 'custom-openai-compatible' && !ensureCloudDisclosure(doc, settings)) return false;
  setCloudStatus(doc, getString('pref-cloudTesting'));
  const testedCredentialRevision = getCloudCredentialRevision(settings.provider);
  const testedSettingsFingerprint = cloudConnectionFingerprint(settings);
  try {
    const apiKey = await cloudCredentialStore.get(settings.provider);
    if (!apiKey) {
      // A key may have been removed outside this preferences window. Do not
      // leave a previously verified provider looking usable in that case.
      setCloudConnectionVerified(false, settings.provider);
      setCloudStatus(doc, getString('pref-cloudApiKeyMissing'));
      return false;
    }
    if (getCloudCredentialRevision(settings.provider) !== testedCredentialRevision
        || cloudConnectionFingerprint(getCloudModelSettings()) !== testedSettingsFingerprint
        || (settings.provider === 'custom-openai-compatible' && !hasCurrentCloudConsent(settings.provider, settings))) {
      return false;
    }
    const adapter = createCloudEmbeddingRequestAdapter(settings, apiKey);
    const client = new CloudEmbeddingClient({
      adapter,
      dimensions: settings.dimensions,
      apiKey,
      batchSize: settings.batchSize,
    });
    await client.probe();
    const currentSettings = getCloudModelSettings();
    if (getCloudCredentialRevision(settings.provider) !== testedCredentialRevision
        || cloudConnectionFingerprint(currentSettings) !== testedSettingsFingerprint) {
      throw new Error('The Cloud credential or model settings changed during testing.');
    }
    setCloudConnectionVerified(true, settings.provider);
    if (getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID) embeddingPipeline.reset();
    setCloudStatus(doc, getString('pref-cloudConnectionVerified'));
    return true;
  } catch (error: any) {
    setCloudConnectionVerified(false, settings.provider);
    setCloudStatus(doc, getString('pref-cloudTestFailed', { error: error?.message || error }));
    return false;
  }
}

async function refreshCloudDependents(doc: any): Promise<void> {
  if (getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID) embeddingPipeline.reset();
  autoIndexManager.reload();
  if (!docAlive(doc)) return;
  await populateModelMenu(doc);
  refreshModelInputPolicy(doc);
  await renderCoverage(doc);
}

async function refreshAfterCloudProviderChange(doc: any): Promise<void> {
  const preview = doc.getElementById('zotseek-cloud-key-preview');
  if (preview) preview.textContent = '';
  briefModelSuggestions = [];
  briefModelSuggestionProvider = '';
  briefModelDiscoveryGeneration++;
  briefService.cancelAll();
  await renderCloudSettings(doc);
  await refreshCloudDependents(doc);
  if (docAlive(doc)) await renderBriefSettings(doc);
}

function revealCloudSettings(doc: any, showAdvanced = false): void {
  const models = doc.getElementById('zotseek-group-models');
  const cloud = doc.getElementById('zotseek-cloud-settings');
  const advanced = doc.getElementById('zotseek-cloud-advanced-settings');
  if (models) models.open = true;
  if (cloud) cloud.open = true;
  if (showAdvanced && advanced) advanced.open = true;
  cloud?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}

async function prepareCloudSelection(doc: any): Promise<boolean> {
  const window = doc.defaultView;
  if (!window || window.closed) return false;
  let settings = getCloudModelSettings();
  let providerChanged = false;
  const previouslyConfigured = getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID ||
    hasCurrentCloudConsent(settings.provider, settings) || isCloudConnectionVerified(settings.provider) ||
    (settings.provider === 'custom-openai-compatible' && !!getAuthorizedCustomEmbeddingEndpoint());
  if (!previouslyConfigured && Zotero.Prefs.get(CLOUD_PROVIDER_CONFIRMED_PREF, true) !== true) {
    const previousProvider = settings.provider;
    const selected = promptForCloudProvider(
      Services.prompt, window, {
        title: getString('pref-cloudProviderChoiceTitle'),
        message: getString('pref-cloudProviderChoiceMessage'),
        custom: getString('pref-cloudProviderCustomOption'),
      }, previousProvider,
    );
    if (selected === null) return false;
    const confirmed = await commitModelConfiguration(() => {
      const current = getCloudModelSettings();
      if (window.closed || current.provider !== previousProvider) return null;
      const chosen = selected === previousProvider ? current : setCloudProvider(selected);
      Zotero.Prefs.set(CLOUD_PROVIDER_CONFIRMED_PREF, true, true);
      return chosen;
    });
    if (confirmed === null) return false;
    settings = confirmed;
    providerChanged = selected !== previousProvider;
  }
  const { provider } = settings;
  const fingerprint = cloudConnectionFingerprint(settings);
  const stillSelected = () => !window.closed && cloudConnectionFingerprint(getCloudModelSettings()) === fingerprint;
  if (!stillSelected()) return false;
  const authorized = settings.configured && ensureCloudDisclosure(doc, settings);
  if (!stillSelected()) return false;
  if (providerChanged) await refreshAfterCloudProviderChange(doc);
  if (!stillSelected()) return false;
  if (!settings.configured) {
    const custom = provider === 'custom-openai-compatible';
    revealCloudSettings(doc, true);
    setCloudStatus(doc, getString(custom ? 'pref-cloudSetupCustom' : 'pref-cloudUnconfigured'));
    if (custom) doc.getElementById('zotseek-cloud-base-url')?.focus();
    return false;
  }
  if (!authorized) return false;
  let hasKey = false;
  try { hasKey = await cloudCredentialStore.has(provider); } catch (error: any) {
    setCloudStatus(doc, getString('pref-cloudSecureStorageError', { error: error?.message || error }));
    return false;
  }
  if (!stillSelected()) return false;
  if (!hasKey && !await promptAndSaveCloudApiKey(doc)) return false;
  if (!stillSelected()) return false;
  if (!isCloudConnectionVerified(provider) && !await testCloudConnection(doc, settings)) return false;
  return stillSelected();
}

async function maybePromptReindex(doc: any, modelId: string): Promise<void> {
  const { covered, total } = await vectorStoreSQLite.getCoverage(modelId);
  if (total === 0 || covered >= total) return;
  const missing = total - covered;
  const provider = getModel(modelId)?.cloudProvider;
  const cloud = !!provider;
  const initial = covered === 0;
  const title = initial
    ? (cloud ? 'pref-modelBuildCloudTitle' : 'pref-modelBuildLocalTitle')
    : (cloud ? 'pref-modelFillCloudTitle' : 'pref-modelFillLocalTitle');
  const action = initial
    ? (cloud ? 'pref-modelBuildCloud' : 'pref-modelBuildLocal')
    : (cloud ? 'pref-modelFillCloud' : 'pref-modelFillLocal');
  const message = [
    getString('pref-modelCoveragePreserve'),
    getString(initial ? 'pref-modelCoverageEmpty' : 'pref-modelCoveragePartial', { total, missing }),
    provider ? getString('pref-modelCoverageCloud', { provider: getCloudProviderLabel(provider) })
      : getString(initial ? 'pref-modelCoverageBuild' : 'pref-modelCoverageFill'),
  ].join('\n\n');
  const yes = openIndexConfirmationPrompt(
    Services.prompt, doc.defaultView || null, getString(title), message, getString(action),
    getString(initial ? 'pref-modelBuildLater' : 'pref-modelFillLater'),
  );
  if (yes) {
    const zs = (typeof Zotero !== 'undefined') ? (Zotero as any).ZotSeek : null;
    if (zs && zs.api && typeof zs.api.reindexForActiveModel === 'function') {
      await zs.api.reindexForActiveModel();
      // Guard: prefs window may have been closed while reindex ran
      if (docAlive(doc)) await renderCoverage(doc);
    } else {
      if (docAlive(doc)) {
        const statusEl = doc.getElementById('zotseek-embeddingModel-status');
        if (statusEl) statusEl.textContent = getString('pref-modelCoverageStartError');
      }
    }
  }
}

async function populateModelMenu(doc: any): Promise<void> {
  const menu = doc.getElementById('zotseek-pref-embeddingModel');
  if (!menu) return;
  const popup = menu.querySelector('menupopup');
  if (!popup) return;
  popup.replaceChildren();
  for (const m of getAllModels()) {
    if (m.runtime !== 'onnx') continue;
    const onDisk = m.bundled || await isModelOnDisk(m);
    const state = getLocalModelMenuState(m, onDisk);
    const status = state === 'bundled'
      ? getString('pref-modelStatusBundled')
      : state === 'installed'
        ? getString('pref-modelStatusInstalled')
        : getString('pref-modelStatusDownload', { size: m.approxSizeMB });
    const mi = doc.createXULElement('menuitem');
    mi.setAttribute('value', m.id);
    mi.setAttribute(
      'label',
      `${m.label} · ${m.dimensions}d${m.multilingual ? ` · ${getString('pref-modelMultilingual')}` : ''} · ${status}`,
    );
    popup.appendChild(mi);
  }
  const serverConfig = getLastServerModelConfigLoadResult();
  const serverItem = doc.createXULElement('menuitem');
  serverItem.setAttribute('value', SERVER_SLOT_SELECTION_ID);
  const serverLabel = serverConfig?.kind === 'ready' && serverConfig.model
    ? getString('pref-localServerReady', { model: serverConfig.model.serverModelName })
    : getString('pref-localServerState', {
        state: serverConfig?.kind === 'unknown' ? 'UNKNOWN' : 'NONE',
      });
  serverItem.setAttribute('label', serverLabel);
  popup.appendChild(serverItem);

  const cloudItem = doc.createXULElement('menuitem');
  cloudItem.setAttribute('value', CLOUD_SLOT_SELECTION_ID);
  const cloudSettings = getCloudModelSettings();
  cloudItem.setAttribute(
    'label',
    cloudSettings.configured && isCloudConnectionVerified()
      ? getString('pref-cloudSlotReady', { model: cloudSettings.modelName })
      : getString('pref-cloudSlotSetup'),
  );
  popup.appendChild(cloudItem);

  const active = getActiveModelSelectionId();
  const items = popup.querySelectorAll('menuitem');
  for (let i = 0; i < items.length; i++) {
    if (items[i].getAttribute('value') === active) { menu.selectedIndex = i; break; }
  }
}

async function showManualDownloadGuide(doc: any, model: NonNullable<ReturnType<typeof getModel>>): Promise<void> {
  const installDir = getModelInstallDir(model);
  const pageUrl = getModelDownloadPageUrl(model);
  const files = model.files.map((file) => `• ${file}`).join('\n');
  openManualModelDownloadGuide(
    Services.prompt,
    doc.defaultView || null,
    getString('modelDownloadManualTitle'),
    getString('modelDownloadManualMessage', {
      model: model.label,
      page: pageUrl,
      files,
      path: installDir,
    }),
    getString('modelDownloadOpenPage'),
    getString('modelDownloadOpenLocation'),
    getString('modelDownloadClose'),
    () => Zotero.launchURL(pageUrl),
    () => {
      void ensureModelInstallDir(model).then((path) => {
        if (!revealFileLocation(path)) {
          Services.prompt.alert(
            doc.defaultView || null,
            getString('modelDownloadRevealFailedTitle'),
            getString('modelDownloadRevealFailedMessage', { path }),
          );
        }
      }).catch((error: any) => {
        Services.prompt.alert(
          doc.defaultView || null,
          getString('modelDownloadRevealFailedTitle'),
          getString('modelDownloadRevealFailedMessage', {
            path: `${installDir}\n${error?.message || error}`,
          }),
        );
      });
    },
  );
}

function refreshModelInputPolicy(doc: any): void {
  const Z = getZotero();
  if (!Z) return;
  const model = getModel(getActiveModelSelectionId());
  const input = doc.getElementById('zotseek-pref-maxTokens') as HTMLInputElement | null;
  const status = doc.getElementById('zotseek-pref-maxTokensPolicy');
  if (!model) {
    if (input) input.disabled = true;
    if (status) status.textContent = getString('pref-serverModelIncomplete');
    return;
  }
  if (input) input.disabled = false;
  const policy = resolveModelInputPolicy(
    model,
    Z.Prefs.get('zotseek.maxTokens', true),
  );
  if (input) {
    input.min = '50';
    input.max = String(policy.maxInputTokens ?? 8192);
    input.value = String(policy.effectiveChunkTokens);
  }
  if (status) {
    status.textContent = getString('pref-modelInputPolicy', {
      limit: policy.maxInputTokens ?? getString('pref-modelInputUnknown'),
      recommended: policy.recommendedChunkTokens,
    });
  }
}

async function renderCoverage(doc: any): Promise<void> {
  const el = doc.getElementById('zotseek-embeddingModel-coverage');
  if (!el) return;
  el.replaceChildren();
  const text = doc.createElement('span');
  if (getActiveModelSelectionId() === SERVER_SLOT_SELECTION_ID &&
      getLastServerModelConfigLoadResult()?.kind !== 'ready') {
    text.textContent = getString('pref-serverModelIncomplete');
    el.appendChild(text);
    return;
  }
  if (getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID &&
      !isCloudConnectionVerified()) {
    text.textContent = getString('pref-cloudConnectionNotVerified');
    el.appendChild(text);
    return;
  }
  const active = getActiveModelId();
  const { covered, total } = await vectorStoreSQLite.getCoverage(active);
  text.textContent = total === 0
    ? getString('pref-modelCoverageNoItems')
    : getString('pref-modelCoverage', { covered, total });
  el.appendChild(text);
}

function setBriefStatus(doc: any, message: string, phase?: BriefConnectionPhase): void {
  renderBriefConnectionStatus(doc.getElementById('zotseek-brief-connection-status'), message, phase);
}

function setBriefTestControlsDisabled(doc: any, disabled: boolean): void {
  for (const id of ['zotseek-brief-test', 'zotseek-brief-create-prompts', 'zotseek-brief-model', 'zotseek-brief-max-input',
    'zotseek-brief-max-output', 'zotseek-brief-thinking-enabled', 'zotseek-brief-refresh-models']) {
    const node = doc.getElementById(id) as any;
    if (node) node.disabled = disabled;
  }
}

function setBriefSettingsStatus(doc: any, message: string): void {
  const status = doc.getElementById('zotseek-brief-settings-status');
  if (status) status.textContent = message;
}

function briefPromptSummary(prompt: any): string {
  if (prompt?.source === 'bundled') {
    return getString('pref-brief-prompt-bundled', { file: prompt.filename || '' });
  }
  const updated = prompt?.updatedAt
    ? new Date(prompt.updatedAt).toLocaleString()
    : getString('pref-brief-prompt-time-unknown');
  return getString('pref-brief-prompt-custom', {
    file: prompt?.filename || '',
    updated,
  });
}

function renderBriefModelSuggestions(doc: any): void {
  briefModelAutocompletes.get(doc)?.refresh();
}

async function loadBriefModelSuggestions(doc: any, force = false): Promise<void> {
  const provider = getCloudModelSettings().provider;
  if (!force && briefModelSuggestionProvider === provider && briefModelSuggestions.length > 0) {
    renderBriefModelSuggestions(doc);
    return;
  }
  const generation = ++briefModelDiscoveryGeneration;
  setBriefSettingsStatus(doc, getString('pref-brief-models-loading'));
  try {
    const suggestions = await briefService.discoverModels(force);
    if (generation !== briefModelDiscoveryGeneration
        || getCloudModelSettings().provider !== provider || !docAlive(doc)) return;
    briefModelSuggestions = suggestions;
    briefModelSuggestionProvider = provider;
    renderBriefModelSuggestions(doc);
    setBriefSettingsStatus(doc, suggestions.length > 0
      ? getString('pref-brief-models-loaded', { count: suggestions.length })
      : getString('pref-brief-models-empty'));
  } catch (error: any) {
    if (generation !== briefModelDiscoveryGeneration || !docAlive(doc)) return;
    // Discovery is advisory. Manual model IDs and connection tests remain available.
    renderBriefModelSuggestions(doc);
    setBriefSettingsStatus(doc, getString('pref-brief-models-failed', {
      error: error?.message || error,
    }));
  }
}

async function renderBriefSettings(doc: any): Promise<void> {
  const generation = (briefSettingsRenderGenerations.get(doc) || 0) + 1;
  briefSettingsRenderGenerations.set(doc, generation);
  try {
    const status = await briefService.getStatus();
    // A pending blur/save render must not repaint an older verification after a test.
    if (!docAlive(doc) || briefSettingsRenderGenerations.get(doc) !== generation) return;
    const testing = briefConnectionTests.has(doc);
    const feedback = briefConnectionFeedback.get(doc)?.read(
      briefConnectionContext(status, getCloudCredentialRevision(status.provider)), status.connectionVerified,
    );
    const checkbox = doc.getElementById('zotseek-pref-brief-enabled') as any;
    if (checkbox) checkbox.checked = status.enabled;

    const provider = doc.getElementById('zotseek-brief-provider-status');
    if (provider) {
      provider.textContent = getString('pref-brief-provider-summary', {
        provider: status.providerLabel,
        credential: status.hasCredential
          ? getString('pref-brief-key-configured')
          : getString('pref-brief-key-missing'),
      });
    }

    const model = doc.getElementById('zotseek-brief-model') as HTMLInputElement | null;
    const maxInput = doc.getElementById('zotseek-brief-max-input') as HTMLInputElement | null;
    const maxOutput = doc.getElementById('zotseek-brief-max-output') as HTMLInputElement | null;
    const thinking = doc.getElementById('zotseek-brief-thinking-enabled') as any;
    if (model) model.value = status.config.settings.modelName;
    if (maxInput) maxInput.value = String(status.config.settings.maxInputTokens);
    if (maxOutput) maxOutput.value = String(status.config.settings.maxOutputTokens);
    if (thinking) {
      thinking.checked = status.config.settings.thinkingEnabled;
      thinking.disabled = testing || status.provider !== 'alibaba-bailian';
    }

    const standard = doc.getElementById('zotseek-brief-standard-prompt-status');
    const review = doc.getElementById('zotseek-brief-review-prompt-status');
    if (standard) standard.textContent = briefPromptSummary(status.prompts.standard);
    if (review) review.textContent = briefPromptSummary(status.prompts.review);

    const connectionKey = !status.providerSupported
      ? 'pref-brief-unsupported-provider'
      : !status.hasCredential
        ? 'pref-brief-key-required'
        : status.connectionVerified
          ? 'pref-brief-connection-verified'
          : 'pref-brief-connection-not-verified';
    setBriefStatus(doc, testing ? getString('pref-brief-testing') : feedback?.message || getString(connectionKey),
      testing ? 'testing' : feedback?.phase || (status.connectionVerified ? 'verified' : undefined));
    if (status.config.status === 'invalid') {
      setBriefSettingsStatus(doc, getString('pref-brief-invalid-settings', {
        error: status.config.error || '',
      }));
    } else if (status.setup.status === 'damaged') {
      setBriefSettingsStatus(doc, getString('brief-wizard-setup-damaged'));
    } else if (!status.busy) {
      setBriefSettingsStatus(doc, '');
    }

    const test = doc.getElementById('zotseek-brief-test') as any;
    const create = doc.getElementById('zotseek-brief-create-prompts') as any;
    if (test) test.disabled = testing || status.busy || !status.providerSupported || !status.hasCredential;
    if (create) create.disabled = testing || status.busy || !status.enabled;
    for (const id of ['zotseek-brief-model', 'zotseek-brief-max-input',
      'zotseek-brief-max-output', 'zotseek-brief-refresh-models']) {
      const node = doc.getElementById(id) as any;
      if (node) node.disabled = testing;
    }
  } catch (error: any) {
    if (!docAlive(doc) || briefSettingsRenderGenerations.get(doc) !== generation) return;
    setBriefStatus(doc, getString('pref-brief-status-failed', {
      error: error?.message || error,
    }), 'failed');
  }
}

function saveBriefSettingsFromUI(doc: any): boolean {
  const model = (doc.getElementById('zotseek-brief-model') as HTMLInputElement | null)?.value || '';
  const maxInput = Number((doc.getElementById('zotseek-brief-max-input') as HTMLInputElement | null)?.value);
  const maxOutput = Number((doc.getElementById('zotseek-brief-max-output') as HTMLInputElement | null)?.value);
  const thinking = (doc.getElementById('zotseek-brief-thinking-enabled') as any)?.checked === true;
  try {
    briefService.updateSettings({
      modelName: model,
      maxInputTokens: maxInput,
      maxOutputTokens: maxOutput,
      thinkingEnabled: thinking,
    });
    setBriefSettingsStatus(doc, getString('pref-brief-settings-saved'));
    return true;
  } catch (error: any) {
    setBriefSettingsStatus(doc, getString('pref-brief-invalid-settings', {
      error: error?.message || error,
    }));
    return false;
  }
}

async function pickBriefPromptFile(doc: any, slot: BriefPromptSlot): Promise<void> {
  const Z = getZotero();
  if (!Z?.FilePicker) throw new Error('Zotero FilePicker is unavailable.');
  const picker = new Z.FilePicker();
  picker.init(
    doc.defaultView || null,
    getString(slot === 'standard'
      ? 'pref-brief-import-standard'
      : 'pref-brief-import-review'),
    picker.modeOpen,
  );
  picker.appendFilter('Markdown / Text', '*.md; *.txt');
  const result = await picker.show();
  if (result !== picker.returnOK || !picker.file?.path) return;
  await briefService.importPrompt(slot, picker.file.path);
  await renderBriefSettings(doc);
}

async function openBriefSetupWizard(doc: any, reconfigurePrompts = false): Promise<boolean> {
  const args = {
    input: {
      initialLanguage: String(
        Services?.locale?.appLocaleAsBCP47 || getZotero()?.locale || '',
      ),
      reconfigurePrompts,
    },
    output: null,
  };
  (doc.defaultView as any)?.openDialog?.(
    'chrome://zotseek/content/briefPromptWizard.xhtml',
    '',
    'chrome,dialog,modal,centerscreen,resizable=yes',
    args,
  );
  await renderBriefSettings(doc);
  const status = await briefService.getStatus();
  return status.setup.status === 'ready';
}

async function renderManageModels(doc: any): Promise<void> {
  const host = doc.getElementById('zotseek-manageModels');
  if (!host) return;
  host.replaceChildren();
  host.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:6px 12px;align-items:center;';
  const active = getActiveModelId();
  const statsByModel = new Map(
    (await vectorStoreSQLite.getPerModelStats()).map(s => [s.modelId, s]));
  for (const m of getAllModels()) {
    // Cloud configuration and credentials have their own settings card below.
    if (m.runtime === 'cloud') continue;
    if (m.runtime !== 'server') {
      const onDisk = m.bundled || await isModelOnDisk(m);
      if (!onDisk) continue;
    }
    const label = doc.createElement('span');
    const labelText = m.runtime === 'server'
      ? getString('pref-modelServerEntry', {
        model: m.serverModelName ?? m.label, dimensions: m.dimensions, url: m.baseUrl ?? '',
      })
      : `${m.label} · ${m.dimensions}d`;
    label.textContent = labelText;
    label.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    label.title = labelText;
    // Per-model index statistics (items / chunks / embedding storage).
    const st = statsByModel.get(m.id);
    const statsEl = doc.createElement('span');
    statsEl.style.cssText = 'font-size:11px;opacity:.6;white-space:nowrap;';
    if (st && st.chunks > 0) {
      const mb = st.storageBytes / 1024 / 1024;
      statsEl.textContent = getString('pref-modelIndexStats', {
        items: st.items, chunks: st.chunks, size: mb >= 1 ? mb.toFixed(0) + ' MB' : '<1 MB',
      });
    } else {
      statsEl.textContent = getString('pref-modelNotIndexed');
    }
    const btn = doc.createElement('button') as any;
    const removable = m.runtime !== 'server' && !m.bundled && m.id !== active;
    btn.textContent = getString(m.runtime === 'server' ? 'pref-modelConfiguredInJson' : 'pref-removeModel');
    btn.disabled = !removable;
    if (!removable) {
      btn.title = getString(m.runtime === 'server'
        ? 'pref-modelServerEditHint'
        : (m.bundled
          ? 'pref-modelBundledRemovalHint'
          : 'pref-modelActiveRemovalHint'));
    }
    btn.addEventListener('click', async () => {
      const yes = openIndexConfirmationPrompt(
        Services.prompt, doc.defaultView || null, getString('pref-removeModel'),
        getString('pref-removeModelMessage', { model: m.label }),
        getString('pref-removeModel'), getString('indexing-confirmCancel'),
      );
      if (!yes || m.id === getActiveModelId()) return;
      await removeModelFiles(m);
      await vectorStoreSQLite.deleteModelEmbeddings(m.id);
      if (docAlive(doc)) await renderManageModels(doc);
      if (docAlive(doc)) await populateModelMenu(doc);
    });
    const reason = doc.createElement('span');
    reason.textContent = removable
      ? ''
      : getString(m.runtime === 'server'
        ? 'pref-modelTemplate'
        : (m.bundled ? 'pref-modelStatusBundled' : 'pref-modelActive'));
    reason.style.cssText = 'font-size:11px;opacity:.6;white-space:nowrap;';
    host.append(label, statsEl, reason, btn);
  }
  const note = doc.createElement('div');
  note.textContent = getString('pref-manageModelsNote');
  note.style.cssText = 'font-size:11px;opacity:.6;margin-top:8px;grid-column: 1 / -1;';
  host.appendChild(note);
}

function renderServerTemplateStatus(doc: any): void {
  const result = getLastServerModelConfigLoadResult();
  const path = result?.path || getServerModelConfigPath();
  const pathEl = doc.getElementById('zotseek-server-config-path');
  if (pathEl) pathEl.textContent = path;

  const statusEl = doc.getElementById('zotseek-server-config-status');
  if (!statusEl) return;
  if (!result) {
    statusEl.textContent = getString('pref-serverConfigNotLoaded');
  } else if (result.kind === 'unknown') {
    statusEl.textContent = getString('pref-serverConfigErrors', {
      errors: result.errors.length,
    });
  } else if (result.kind === 'none') {
    statusEl.textContent = getString('pref-serverConfigNone');
  } else {
    statusEl.textContent = getString('pref-serverConfigLoaded', {
      model: result.model?.serverModelName || '',
    });
  }
}

/** Groups open by default; all others start collapsed. */
const DEFAULT_OPEN_GROUPS = new Set(['zotseek-group-status', 'zotseek-group-models']);

let prefsSearchCleanup: (() => void) | null = null;

function applyDefaultGroupStates(doc: any): void {
  const groups = doc.querySelectorAll(
    'details.zotseek-prefs-group, details.zotseek-model-settings',
  );
  for (const g of groups) {
    if (DEFAULT_OPEN_GROUPS.has(g.id)) g.setAttribute('open', '');
    else g.removeAttribute('open');
  }
}

/**
 * Zotero's settings search reveals matching rows by data-search-strings,
 * but content inside a closed details element would stay hidden. While a
 * search term is active, open every group; restore defaults when cleared.
 * If the search field cannot be found (Zotero DOM change), do nothing:
 * groups remain manually collapsible.
 */
function initPrefsGroupSearchSync(doc: any): void {
  try {
    const winDoc = doc.ownerGlobal?.document || doc;
    const searchBox: any = winDoc.getElementById('prefs-search')
      || winDoc.querySelector('search-textbox, input[type="search"]');
    if (!searchBox) return;
    const onInput = () => {
      try {
        if (!docAlive(doc)) return;
        const term = String(searchBox.value || '').trim();
        if (term) {
          const groups = doc.querySelectorAll(
            'details.zotseek-prefs-group, details.zotseek-model-settings',
          );
          for (const g of groups) g.setAttribute('open', '');
        } else {
          applyDefaultGroupStates(doc);
        }
      } catch { /* pane going away; nothing to sync */ }
    };
    searchBox.addEventListener('input', onInput);
    searchBox.addEventListener('command', onInput);
    prefsSearchCleanup = () => {
      try {
        searchBox.removeEventListener('input', onInput);
        searchBox.removeEventListener('command', onInput);
      } catch { /* ignore */ }
      prefsSearchCleanup = null;
    };
    // The pane can be opened while a term is already active; sync now.
    onInput();
  } catch { /* non-fatal: groups still usable manually */ }
}

function teardownPrefsGroupSearchSync(): void {
  if (prefsSearchCleanup) prefsSearchCleanup();
}

class PreferencesManager {
  private window: Window | null = null;
  private logger: any;

  constructor() {
    const Z = getZotero();
    this.logger = {
      info: (msg: string) => Z?.debug(`[ZotSeek] [Preferences] ${msg}`),
      error: (msg: string) => Z?.debug(`[ZotSeek] [ERROR] [Preferences] ${msg}`),
      debug: (msg: string) => Z?.debug(`[ZotSeek] [DEBUG] [Preferences] ${msg}`)
    };
  }

  /**
   * Initialize the preference pane
   */
  async init(window: Window, pluginVersion?: string): Promise<void> {
    this.window = window;
    this.logger.info('Initializing preference pane');

    try {
      // Register FTL for localization (linkset in sub-pane XHTML isn't processed)
      (window as any).MozXULElement?.insertFTLIfNeeded('zotseek.ftl');

      const doc = window.document;
      const aboutVersion = doc.getElementById('zotseek-about-version-value');
      if (aboutVersion) aboutVersion.textContent = pluginVersion || '—';

      // Zotero places its generated heading just before the imported preference pane.
      const heading = doc.getElementById('zotseek-preferences')?.previousElementSibling;
      if (pluginVersion && heading?.localName === 'h1') {
        let headingVersion = heading.querySelector('.zotseek-heading-version');
        if (!headingVersion) {
          const titleText = heading.firstChild;
          if (titleText && titleText.nodeType === titleText.TEXT_NODE) {
            const title = doc.createElementNS('http://www.w3.org/1999/xhtml', 'span');
            title.className = 'zotseek-heading-title';
            title.append(titleText);
            heading.prepend(title);
          }

          headingVersion = doc.createElementNS('http://www.w3.org/1999/xhtml', 'span');
          headingVersion.className = 'zotseek-heading-version';
          headingVersion.setAttribute('dir', 'ltr');
          heading.append(' ', headingVersion);
        }
        headingVersion.textContent = `v${pluginVersion}`;
      }

      // Initialize preferences
      this.initPreferences();

      // Populate model selector, coverage line, and manage-models list
      await populateModelMenu(this.window.document);
      await renderCoverage(this.window.document);
      await renderManageModels(this.window.document);

      // Advanced server models are configured in a profile-side JSON template.
      renderServerTemplateStatus(this.window.document);
      await renderCloudSettings(this.window.document);
      await renderBriefSettings(this.window.document);

      // Keep collapsible groups in sync with the Settings search field
      initPrefsGroupSearchSync(this.window.document);

      // Set up event listeners
      this.initEventListeners();

      // Auto-load stats
      await this.loadStatsAndCheckMismatch();

      // Auto-load database health stats (orphan count)
      await this.loadHealthStats();

      // Auto-load reclaimable space info for the Compact Database button
      await this.loadCompactionInfo();

      this.logger.info('Preference pane initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize preferences: ${error}`);
    }
  }

  /**
   * Initialize preference values in UI elements
   */
  private initPreferences(): void {
    if (!this.window) return;
    const doc = this.window.document;
    const Z = getZotero();
    if (!Z) return;

    const storedSearchMode = Z.Prefs.get('extensions.zotero.zotseek.hybridSearch.mode', true);
    const defaultSearchMode = storedSearchMode === 'semantic' || storedSearchMode === 'keyword'
      ? storedSearchMode
      : 'hybrid';

    // Read current preference values
    const prefs = {
      indexingMode: normalizeCurrentIndexingMode(Z.Prefs.get('zotseek.indexingMode', true)),
      defaultSearchMode,
      maxChunksPerPaper: normalizeMaxChunksPerPaper(
        Z.Prefs.get('zotseek.maxChunksPerPaper', true),
      ),
      topK: normalizeSearchTopK(Z.Prefs.get('zotseek.topK', true)),
      minSimilarity: normalizeMinSimilarityPercent(
        Z.Prefs.get('zotseek.minSimilarityPercent', true),
      ),
      excludeBooks: Z.Prefs.get('zotseek.excludeBooks', true) ?? true,
      excludeTag: Z.Prefs.get('zotseek.excludeTag', true) || 'zotseek-exclude',
      autoIndex: Z.Prefs.get('zotseek.autoIndex', true) ?? false,
      mcpServer: Z.Prefs.get('zotseek.mcpServer.enabled', true) ?? false,
      indexScope: Z.Prefs.get('zotseek.indexScope', true) || 'user',
      autoCompact: Z.Prefs.get('zotseek.autoCompact', true) ?? true,
      briefEnabled: Z.Prefs.get('zotseek.brief.enabled', true) ?? false,
    };

    this.logger.debug(`Loaded preferences: ${JSON.stringify(prefs)}`);

    // Set menulist values
    this.setMenulistValue('zotseek-pref-indexingMode', prefs.indexingMode);
    this.setMenulistValue('zotseek-pref-defaultSearchMode', prefs.defaultSearchMode);

    // Set input values
    this.setInputValue('zotseek-pref-maxChunksPerPaper', prefs.maxChunksPerPaper);
    this.setInputValue('zotseek-pref-topK', prefs.topK);
    this.setInputValue('zotseek-pref-minSimilarity', prefs.minSimilarity);

    // Set checkbox values
    this.setCheckboxValue('zotseek-pref-excludeBooks', prefs.excludeBooks);
    this.setCheckboxValue('zotseek-pref-autoIndex', prefs.autoIndex);
    this.setCheckboxValue('zotseek-pref-mcpServer', prefs.mcpServer);
    this.setCheckboxValue('zotseek-pref-autoCompact', prefs.autoCompact);
    this.setCheckboxValue('zotseek-pref-brief-enabled', prefs.briefEnabled);

    // Automatic compaction rides on Zotero.DB.onIdle, which only exists on
    // Zotero 10+. Disable the control rather than hide it, so the requirement
    // in the description text has something to explain.
    const autoCompactCheckbox = this.window?.document.getElementById('zotseek-pref-autoCompact') as any;
    if (autoCompactCheckbox && typeof Z?.DB?.onIdle !== 'function') {
      autoCompactCheckbox.disabled = true;
    }

    // Show/hide MCP server info/warning based on pref and Zotero.Server state
    this.updateMcpServerVisibility(prefs.mcpServer);

    // Set text input values
    this.setInputValue('zotseek-pref-excludeTag', prefs.excludeTag);

    // Set index scope menulist
    this.setMenulistValue('zotseek-pref-indexScope', prefs.indexScope);

    // Update mode cards to match current selection
    this.updateModeCards();
    refreshModelInputPolicy(doc);
  }

  /**
   * Update the visual state of mode selection cards
   * Uses CSS classes for dark mode support
   */
  updateModeCards(): void {
    if (!this.window) return;
    const doc = this.window.document;
    const Z = getZotero();
    if (!Z) return;

    const currentMode = normalizeCurrentIndexingMode(
      Z.Prefs.get('zotseek.indexingMode', true),
    );

    const cards = [
      {
        mode: 'abstract',
        card: doc.getElementById('zotseek-mode-abstract-card') as HTMLElement,
        radio: doc.getElementById('zotseek-mode-abstract-radio') as HTMLElement,
      },
      {
        mode: 'notes',
        card: doc.getElementById('zotseek-mode-notes-card') as HTMLElement,
        radio: doc.getElementById('zotseek-mode-notes-radio') as HTMLElement,
      },
      {
        mode: 'full',
        card: doc.getElementById('zotseek-mode-full-card') as HTMLElement,
        radio: doc.getElementById('zotseek-mode-full-radio') as HTMLElement,
      },
    ];

    // Helper to update radio dot (uses CSS variable for theme support)
    const updateRadio = (radio: HTMLElement | null, selected: boolean) => {
      if (!radio) return;
      // Use CSS variable for border color
      radio.style.borderColor = selected ? 'var(--zotseek-blue)' : 'var(--zotseek-text-tertiary)';
      // Clear existing children
      while (radio.firstChild) {
        radio.removeChild(radio.firstChild);
      }
      // Add dot if selected (uses CSS variable for theme support)
      if (selected) {
        const dot = doc.createElement('span');
        dot.style.cssText = 'width: 8px; height: 8px; background: var(--zotseek-blue); border-radius: 50%;';
        radio.appendChild(dot);
      }
    };

    // Helper to swap CSS classes for card selection state
    const setCardSelected = (card: HTMLElement | null, selected: boolean) => {
      if (!card) return;
      card.classList.remove('zotseek-mode-card-selected', 'zotseek-mode-card-unselected');
      card.classList.add(selected ? 'zotseek-mode-card-selected' : 'zotseek-mode-card-unselected');
    };

    for (const { mode, card, radio } of cards) {
      const selected = currentMode === mode;
      setCardSelected(card, selected);
      updateRadio(radio, selected);
    }
  }

  /**
   * Set up event listeners for UI elements
   */
  private initEventListeners(): void {
    if (!this.window) return;
    const doc = this.window.document;
    const Z = getZotero();
    if (!Z) return;

    // Indexing mode change
    const indexingModeMenu = doc.getElementById('zotseek-pref-indexingMode') as any;
    if (indexingModeMenu) {
      indexingModeMenu.addEventListener('command', () => {
        const value = indexingModeMenu.selectedItem?.value;
        if (value) {
          Z.Prefs.set('zotseek.indexingMode', value, true);
          this.logger.info(`Indexing mode changed to: ${value}`);
          // Check for mismatch after changing
          this.loadStatsAndCheckMismatch();
        }
      });
    }

    // Embedding model change: missing curated models offer automatic or manual installation.
    const modelMenu = doc.getElementById('zotseek-pref-embeddingModel') as any;
    if (modelMenu) {
      modelMenu.addEventListener('command', async () => {
        // Re-entrancy guard: two rapid selections must not race setModel + reindex
        if (modelSwitchInProgress) return;
        modelSwitchInProgress = true;
        const id = modelMenu.selectedItem?.getAttribute('value');
        if (!id) { modelSwitchInProgress = false; return; }
        const statusEl = doc.getElementById('zotseek-embeddingModel-status');
        try {
          const zs = (typeof Zotero !== 'undefined') ? (Zotero as any).ZotSeek : null;
          if (zs?.indexing) {
            if (statusEl) statusEl.textContent = getString('pref-modelSwitchIndexing');
            await populateModelMenu(doc);
            return;
          }
          if (id === CLOUD_SLOT_SELECTION_ID) {
            const ready = await prepareCloudSelection(doc);
            if (!ready) {
              await populateModelMenu(doc);
              return;
            }
          }
          if (id === SERVER_SLOT_SELECTION_ID) {
            await commitModelConfiguration(() => setActiveModelId(SERVER_SLOT_SELECTION_ID));
            const config = getLastServerModelConfigLoadResult();
            if (config?.kind !== 'ready' || !config.model) {
              embeddingPipeline.reset();
              autoIndexManager.stop();
              showServerModelConfigurationPromptIfNeeded();
              if (docAlive(doc)) {
                if (statusEl) statusEl.textContent = getString('pref-serverModelIncomplete');
                await populateModelMenu(doc);
                refreshModelInputPolicy(doc);
                await renderCoverage(doc);
                await renderManageModels(doc);
              }
              return;
            }
          }
          const model = getModel(id);
          if (!model) return;
          if (model.runtime === 'onnx' && !model.bundled && !(await isModelOnDisk(model))) {
            const choice = openModelDownloadChoicePrompt(
              Services.prompt,
              doc.defaultView || null,
              getString('modelDownloadChoiceTitle'),
              getString('modelDownloadChoiceMessage', {
                model: model.label,
                size: model.approxSizeMB,
              }),
              getString('modelDownloadAutomatic'),
              getString('modelDownloadManual'),
              getString('modelDownloadCancel'),
            );
            if (choice === 'cancel') {
              if (docAlive(doc)) await populateModelMenu(doc);
              return;
            }
            if (choice === 'manual') {
              await showManualDownloadGuide(doc, model);
              if (docAlive(doc)) await populateModelMenu(doc);
              return;
            }
            if (docAlive(doc) && statusEl) {
              statusEl.textContent = getString('modelDownloadStarting', { model: model.label });
            }
            await ensureModelDownloaded(model, (done, total) => {
              if (docAlive(doc) && statusEl) {
                statusEl.textContent = getString('modelDownloadProgress', {
                  model: model.label,
                  done,
                  total,
                });
              }
            });
          }
          await embeddingPipeline.setModel(id);   // persists the pref + reloads the worker
          const strategyWritable = typeof zs?.api?.refreshChunkStrategyState === 'function'
            ? await zs.api.refreshChunkStrategyState(true)
            : true;
          if (strategyWritable) autoIndexManager.reload();
          if (docAlive(doc)) {
            if (statusEl) statusEl.textContent = '';
            await populateModelMenu(doc);
            refreshModelInputPolicy(doc);
            await renderCoverage(doc);
            await renderManageModels(doc);
          }
          // maybePromptReindex may trigger a long reindex; guard doc touches inside it
          if (strategyWritable) await maybePromptReindex(doc, model.id);
        } catch (e: any) {
          // Guard: statusEl may throw if the prefs window was closed during a long await
          try {
            if (docAlive(doc) && statusEl) {
              statusEl.textContent = getString('modelDownloadFailed', { error: e?.message || e });
              await populateModelMenu(doc);
            }
          } catch { /* prefs window gone, nothing to update */ }
        } finally {
          modelSwitchInProgress = false;
        }
      });
    }

    const openServerConfigButton = doc.getElementById('zotseek-server-config-open-location');
    openServerConfigButton?.addEventListener('command', () => {
      const result = getLastServerModelConfigLoadResult();
      revealServerModelConfigLocation(
        result?.path || getServerModelConfigPath(),
        this.window,
      );
    });

    const saveChangedCloudSettings = async (): Promise<void> => {
      briefService.cancelAll();
      const settings = await commitModelConfiguration(() => docAlive(doc) ? saveCloudSettingsFromUI(doc) : null);
      if (!settings) return;
      // Reflect verification invalidation before asynchronous model/UI refreshes.
      setCloudStatus(
        doc,
        isCloudConnectionVerified(settings.provider)
          ? getString('pref-cloudConnectionVerified')
          : getString('pref-cloudConnectionNotVerified'),
      );
      await refreshCloudDependents(doc);
      await renderBriefSettings(doc);
    };

    const cloudProvider = doc.getElementById('zotseek-cloud-provider') as HTMLSelectElement | null;
    cloudProvider?.addEventListener('change', async () => {
      const newProvider = cloudProvider.value as CloudProviderId;
      const previous = getCloudModelSettings();
      if (!CLOUD_PROVIDER_OPTIONS.some(option => option.id === newProvider)) {
        cloudProvider.value = previous.provider;
        return;
      }
      if (newProvider === previous.provider) return;
      await commitModelConfiguration(() => setCloudProvider(newProvider));
      await refreshAfterCloudProviderChange(doc);
    });

    const resetCloudSettings = doc.getElementById('zotseek-cloud-reset-settings');
    resetCloudSettings?.addEventListener('command', async () => {
      briefService.cancelAll();
      await commitModelConfiguration(() => resetCloudModelSettings());
      await renderCloudSettings(doc);
      await refreshCloudDependents(doc);
      await renderBriefSettings(doc);
    });

    const cloudMaxInputTokens = doc.getElementById(
      'zotseek-cloud-max-input-tokens',
    ) as HTMLInputElement | null;
    cloudMaxInputTokens?.addEventListener('input', () => {
      const recommended = doc.getElementById(
        'zotseek-cloud-recommended-chunk-tokens',
      ) as HTMLInputElement | null;
      if (recommended) recommended.value = '';
    });
    cloudMaxInputTokens?.addEventListener('change', async () => {
      const recommended = doc.getElementById(
        'zotseek-cloud-recommended-chunk-tokens',
      ) as HTMLInputElement | null;
      const maximum = Number(cloudMaxInputTokens.value);
      if (recommended) {
        recommended.value = Number.isSafeInteger(maximum) && maximum > 0
          ? String(calculateCloudRecommendedChunkTokens(maximum))
          : '';
      }
      await saveChangedCloudSettings();
    });

    for (const id of [
      'zotseek-cloud-bailian-region',
      'zotseek-cloud-model-select',
      'zotseek-cloud-base-url',
      'zotseek-cloud-model',
      'zotseek-cloud-dimensions',
      'zotseek-cloud-query-role',
      'zotseek-cloud-document-role',
      'zotseek-cloud-batch-size',
    ]) {
      doc.getElementById(id)?.addEventListener('change', async () => {
        await saveChangedCloudSettings();
      });
    }

    const cloudSetKey = doc.getElementById('zotseek-cloud-set-key');
    cloudSetKey?.addEventListener('command', async () => {
      if (await promptAndSaveCloudApiKey(doc) &&
          getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID) {
        embeddingPipeline.reset();
      }
      await populateModelMenu(doc);
      await renderBriefSettings(doc);
    });

    const cloudRemoveKey = doc.getElementById('zotseek-cloud-remove-key');
    cloudRemoveKey?.addEventListener('command', async () => {
      const confirmed = openIndexConfirmationPrompt(
        Services.prompt, doc.defaultView || null,
        getString('pref-cloudRemoveApiKeyTitle'),
        getString('pref-cloudRemoveApiKeyMessage'),
        getString('pref-cloudRemoveApiKeyButton'), getString('indexing-confirmCancel'), true,
      );
      if (!confirmed) return;
      try {
        const provider = getCloudModelSettings().provider;
        const wasActive = getActiveModelSelectionId() === CLOUD_SLOT_SELECTION_ID;
        await cloudCredentialStore.clear(provider);
        if (briefService.isBusy()) briefService.cancelAll();
        setCloudConnectionVerified(false, provider);
        if (wasActive) await embeddingPipeline.setModel(DEFAULT_MODEL_ID);
        autoIndexManager.reload();
        await renderCloudSettings(doc);
        await populateModelMenu(doc);
        await renderCoverage(doc);
        await renderBriefSettings(doc);
      } catch (error: any) {
        setCloudStatus(doc, getString('pref-cloudSecureStorageError', {
          error: error?.message || error,
        }));
      }
    });

    const cloudTest = doc.getElementById('zotseek-cloud-test');
    cloudTest?.addEventListener('command', async () => {
      await testCloudConnection(doc);
      await populateModelMenu(doc);
      await renderBriefSettings(doc);
    });

    const cloudAutoIndex = doc.getElementById('zotseek-cloud-auto-index') as any;
    cloudAutoIndex?.addEventListener('command', () => {
      setCloudAutoIndexAllowed(cloudAutoIndex.checked === true);
      autoIndexManager.reload();
    });

    const briefEnabled = doc.getElementById('zotseek-pref-brief-enabled') as any;
    briefEnabled?.addEventListener('command', async () => {
      briefService.setEnabled(briefEnabled.checked === true);
      if (briefEnabled.checked !== true) {
        setBriefSettingsStatus(doc, getString('pref-brief-cancelling'));
      } else {
        await renderBriefSettings(doc);
        await openBriefSetupWizard(doc);
      }
      await renderBriefSettings(doc);
    });

    const openCloudSettings = doc.getElementById('zotseek-brief-open-cloud-settings');
    openCloudSettings?.addEventListener('command', () => revealCloudSettings(doc));

    briefModelAutocompletes.get(doc)?.destroy();
    briefModelAutocompletes.set(doc, attachBriefModelAutocomplete(doc,
      'zotseek-brief-model', () => briefModelSuggestions));

    for (const id of [
      'zotseek-brief-model',
      'zotseek-brief-max-input',
      'zotseek-brief-max-output',
      'zotseek-brief-thinking-enabled',
    ]) {
      doc.getElementById(id)?.addEventListener('change', async () => {
        if (saveBriefSettingsFromUI(doc)) await renderBriefSettings(doc);
      });
    }

    const briefModel = doc.getElementById('zotseek-brief-model') as HTMLInputElement | null;
    briefModel?.addEventListener('focus', () => { void loadBriefModelSuggestions(doc); });
    doc.getElementById('zotseek-brief-refresh-models')?.addEventListener('command', () => {
      void loadBriefModelSuggestions(doc, true);
    });

    const briefTest = doc.getElementById('zotseek-brief-test') as any;
    briefTest?.addEventListener('command', async () => {
      if (briefConnectionTests.has(doc)) return;
      if (!saveBriefSettingsFromUI(doc)) return;
      const accepted = openIndexConfirmationPrompt(
        Services.prompt,
        doc.defaultView || null,
        getString('pref-brief-test-consent-title'),
        getString('pref-brief-test-consent-message', {
          provider: getCloudProviderLabel(getCloudModelSettings().provider),
        }),
        getString('pref-brief-test-confirm'), getString('indexing-confirmCancel'),
      );
      if (!accepted) return;
      briefConnectionTests.add(doc);
      setBriefTestControlsDisabled(doc, true);
      setBriefStatus(doc, getString('pref-brief-testing'), 'testing');
      let feedback = briefConnectionFeedback.get(doc);
      if (!feedback) {
        feedback = new BriefConnectionFeedback();
        briefConnectionFeedback.set(doc, feedback);
      }
      let attempt: number | undefined;
      let failure: string | undefined;
      try {
        const status = await briefService.getStatus();
        attempt = feedback.begin(briefConnectionContext(status, getCloudCredentialRevision(status.provider)),
          getString('pref-brief-testing'));
        await briefService.testConnection();
        feedback.finish(attempt, 'verified', getString('pref-brief-connection-verified'));
      } catch (error: any) {
        failure = getString('pref-brief-test-failed', {
          error: error?.message || error,
        });
        if (attempt !== undefined) feedback.finish(attempt, 'failed', failure);
      } finally {
        briefConnectionTests.delete(doc);
        await renderBriefSettings(doc);
        if (failure && attempt === undefined && docAlive(doc)) setBriefStatus(doc, failure, 'failed');
      }
    });

    const createPrompts = doc.getElementById('zotseek-brief-create-prompts');
    createPrompts?.addEventListener('command', async () => {
      try {
        const status = await briefService.getStatus();
        if (!status.enabled) return;
        await openBriefSetupWizard(doc, true);
      } catch (error: any) {
        setBriefSettingsStatus(doc, getString('pref-brief-status-failed', {
          error: error?.message || error,
        }));
      }
    });

    for (const [id, slot] of [
      ['zotseek-brief-import-standard', 'standard'],
      ['zotseek-brief-import-review', 'review'],
    ] as const) {
      doc.getElementById(id)?.addEventListener('command', async () => {
        try {
          await pickBriefPromptFile(doc, slot);
        } catch (error: any) {
          setBriefSettingsStatus(doc, getString('pref-brief-import-failed', {
            error: error?.message || error,
          }));
        }
      });
    }

    const resetBriefPrompts = doc.getElementById('zotseek-brief-reset-prompts');
    resetBriefPrompts?.addEventListener('command', async () => {
      if (!openIndexConfirmationPrompt(
        Services.prompt, doc.defaultView || null,
        getString('pref-brief-reset-title'),
        getString('pref-brief-reset-message'),
        getString('pref-brief-reset-confirm'), getString('indexing-confirmCancel'),
      )) return;
      try {
        await briefService.resetPrompts();
        await renderBriefSettings(doc);
        setBriefSettingsStatus(doc, getString('pref-brief-reset-done'));
      } catch (error: any) {
        setBriefSettingsStatus(doc, getString('pref-brief-status-failed', {
          error: error?.message || error,
        }));
      }
    });

    const defaultSearchMode = doc.getElementById('zotseek-pref-defaultSearchMode') as any;
    const saveDefaultSearchMode = () => {
      const mode = defaultSearchMode?.value;
      if (mode === 'hybrid' || mode === 'semantic' || mode === 'keyword') {
        Z.Prefs.set('extensions.zotero.zotseek.hybridSearch.mode', mode, true);
        this.logger.debug(`Default search mode changed to: ${mode}`);
      }
    };
    defaultSearchMode?.addEventListener('command', saveDefaultSearchMode);
    defaultSearchMode?.addEventListener('change', saveDefaultSearchMode);

    // Number inputs
    const numberInputs = [
      {
        id: 'zotseek-pref-maxChunksPerPaper',
        pref: 'zotseek.maxChunksPerPaper',
        bounds: MAX_CHUNKS_PER_PAPER_BOUNDS,
      },
      { id: 'zotseek-pref-topK', pref: 'zotseek.topK', bounds: SEARCH_TOP_K_BOUNDS },
      {
        id: 'zotseek-pref-minSimilarity',
        pref: 'zotseek.minSimilarityPercent',
        bounds: MIN_SIMILARITY_PERCENT_BOUNDS,
      },
    ];

    for (const { id, pref, bounds } of numberInputs) {
      const input = doc.getElementById(id) as HTMLInputElement;
      if (input) {
        input.addEventListener('change', () => {
          const value = parseIntegerPreferenceInput(input.value, bounds);
          if (!input.checkValidity() || value === null) {
            input.reportValidity();
            return;
          }
          Z.Prefs.set(pref, value, true);
          this.logger.debug(`${pref} changed to: ${value}`);
        });
      }
    }

    const maxTokensInput = doc.getElementById('zotseek-pref-maxTokens') as HTMLInputElement | null;
    if (maxTokensInput) {
      maxTokensInput.addEventListener('change', () => {
        const model = getModel(getActiveModelId());
        const hardLimit = model
          ? resolveModelInputPolicy(model).maxInputTokens ?? 8192
          : 8192;
        const bounds: IntegerPreferenceBounds = { min: 50, max: hardLimit, defaultValue: hardLimit };
        const requested = parseIntegerPreferenceInput(maxTokensInput.value, bounds);
        if (!maxTokensInput.checkValidity() || requested === null) {
          maxTokensInput.reportValidity();
          return;
        }
        Z.Prefs.set('zotseek.maxTokens', requested, true);
        refreshModelInputPolicy(doc);
        this.logger.debug(`zotseek.maxTokens override changed to: ${requested}`);
      });
    }

    const resetTokens = doc.getElementById('zotseek-pref-resetMaxTokens') as any;
    resetTokens?.addEventListener('command', () => {
      Z.Prefs.clear('zotseek.maxTokens', true);
      refreshModelInputPolicy(doc);
      this.logger.debug('zotseek.maxTokens override cleared');
    });

    // Checkbox inputs
    const excludeBooksCheckbox = doc.getElementById('zotseek-pref-excludeBooks') as any;
    if (excludeBooksCheckbox) {
      excludeBooksCheckbox.addEventListener('command', () => {
        const checked = excludeBooksCheckbox.checked;
        Z.Prefs.set('zotseek.excludeBooks', checked, true);
        this.logger.info(`Exclude books changed to: ${checked}`);
      });
    }

    const autoCompactCheckbox = doc.getElementById('zotseek-pref-autoCompact') as any;
    if (autoCompactCheckbox) {
      autoCompactCheckbox.addEventListener('command', () => {
        const checked = autoCompactCheckbox.checked;
        Z.Prefs.set('zotseek.autoCompact', checked, true);
        this.logger.info(`Automatic compaction changed to: ${checked}`);
      });
    }

    const autoIndexCheckbox = doc.getElementById('zotseek-pref-autoIndex') as any;
    if (autoIndexCheckbox) {
      autoIndexCheckbox.addEventListener('command', () => {
        const checked = autoIndexCheckbox.checked;
        Z.Prefs.set('zotseek.autoIndex', checked, true);
        this.logger.info(`Auto-index changed to: ${checked}`);
        // Apply the one-shot startup maintenance preference.
        autoIndexManager.reload();
      });
    }

    const mcpServerCheckbox = doc.getElementById('zotseek-pref-mcpServer') as any;
    if (mcpServerCheckbox) {
      mcpServerCheckbox.addEventListener('command', () => {
        const checked = mcpServerCheckbox.checked;
        Z.Prefs.set('zotseek.mcpServer.enabled', checked, true);
        this.logger.info(`MCP server enabled changed to: ${checked}`);
        this.updateMcpServerVisibility(checked);
      });
    }

    // Index scope change
    const indexScopeMenu = doc.getElementById('zotseek-pref-indexScope') as any;
    if (indexScopeMenu) {
      indexScopeMenu.addEventListener('command', () => {
        const value = indexScopeMenu.selectedItem?.value;
        if (value) {
          Z.Prefs.set('zotseek.indexScope', value, true);
          this.logger.info(`Index scope changed to: ${value}`);
        }
      });
    }

    // Exclude tag input
    const excludeTagInput = doc.getElementById('zotseek-pref-excludeTag') as HTMLInputElement;
    if (excludeTagInput) {
      excludeTagInput.addEventListener('change', () => {
        const value = excludeTagInput.value.trim();
        Z.Prefs.set('zotseek.excludeTag', value, true);
        this.logger.info(`Exclude tag changed to: "${value}"`);
      });
    }

    // Button event listeners
    const refreshBtn = doc.getElementById('zotseek-refresh-stats');
    if (refreshBtn) {
      refreshBtn.addEventListener('command', () => this.loadStatsAndCheckMismatch());
    }

    const clearBtn = doc.getElementById('zotseek-clear-index');
    if (clearBtn) {
      clearBtn.addEventListener('command', () => this.clearIndex());
    }

    const rebuildBtn = doc.getElementById('zotseek-rebuild-index');
    if (rebuildBtn) {
      rebuildBtn.addEventListener('command', () => this.rebuildIndex());
    }

    const updateBtn = doc.getElementById('zotseek-update-index');
    if (updateBtn) {
      updateBtn.addEventListener('command', () => this.updateIndex());
    }
    doc.getElementById('zotseek-index-activity-button')?.addEventListener('command', () => openIndexActivity());

    const compactBtn = doc.getElementById('zotseek-compact-db');
    if (compactBtn) {
      compactBtn.addEventListener('command', () => this.compactDatabase());
    }

    const purgeOrphansBtn = doc.getElementById('zotseek-purge-orphans-btn');
    if (purgeOrphansBtn) {
      purgeOrphansBtn.addEventListener('command', () => this.purgeOrphans());
    }
  }

  /**
   * Load database health stats (orphan count) and update the label.
   */
  async loadHealthStats(): Promise<void> {
    if (!this.window) return;
    const doc = this.window.document;
    const Z = getZotero();
    if (!Z) return;

    try {
      const raw = await Z.DB.valueQueryAsync(
        'SELECT COUNT(*) FROM zotseek.orphan_items'
      );
      const count = Number(raw) || 0;
      const label = doc.getElementById('zotseek-orphan-count');
      if (label) {
        label.setAttribute('data-l10n-args', JSON.stringify({ count }));
        label.textContent = getString('pref-healthOrphans', { count });
      }
      this.logger.debug(`Health stats loaded: ${count} orphans`);
    } catch (e: any) {
      this.logger.error(`loadHealthStats failed: ${e?.message || e}`);
    }
  }

  /**
   * Purge all orphan embeddings after user confirmation.
   */
  private async purgeOrphans(): Promise<void> {
    if (!this.window) return;
    const Z = getZotero();
    if (!Z) return;

    try {
      const before = Number(await Z.DB.valueQueryAsync(
        'SELECT COUNT(*) FROM zotseek.orphan_items'
      )) || 0;

      const confirmed = openIndexConfirmationPrompt(
        Services.prompt, this.window, getString('pref-purgeOrphansTitle'),
        getString('pref-purgeOrphansMessage', { count: before }),
        getString('pref-purgeOrphansConfirm'), getString('indexing-confirmCancel'), true,
      );
      if (!confirmed) return;

      const removed = await vectorStoreSQLite.purgeOrphanIndexes();

      this.logger.info(`Purged ${removed} orphan entries`);

      // Refresh stats: orphan count and overall index stats (chunks/storage).
      await this.loadHealthStats();
      await this.loadStatsAndCheckMismatch();

      const pw = createDesktopProgressWindow();
      pw.changeHeadline('ZotSeek');
      pw.addDescription(getString('pref-purgeOrphansResult', { count: removed }));
      pw.show();
      pw.startCloseTimer(4000);
    } catch (e: any) {
      this.logger.error(`purgeOrphans failed: ${e?.message || e}`);
      const pw = createDesktopProgressWindow();
      pw.changeHeadline(getString('pref-purgeOrphansError'));
      pw.show();
      pw.startCloseTimer(4000);
    }
  }

  /**
   * Load statistics and check for indexing mode mismatch
   */
  async loadStatsAndCheckMismatch(): Promise<void> {
    if (!this.window) return;
    const doc = this.window.document;
    const Z = getZotero();
    if (!Z?.ZotSeek) return;

    const setText = (id: string, value: string) => {
      const el = doc.getElementById(id);
      if (el) el.textContent = value;
    };

    setText('zotseek-stat-papers', '...');

    try {
      const stats = await Z.ZotSeek.getStats();
      
      // Update all statistics
      setText('zotseek-stat-papers', stats.indexedPapers.toLocaleString());
      setText('zotseek-stat-chunks', stats.totalChunks.toLocaleString());
      setText('zotseek-stat-storage', stats.storageSize);
      setText('zotseek-stat-dbpath', stats.databasePath || '-');
      setText('zotseek-stat-model-line', getString('pref-modelLine', { model: stats.modelId }));
      setText('zotseek-stat-avg-line', getString('pref-avgLine', { avg: stats.avgChunksPerPaper }));
      setText('zotseek-stat-lastindexed-line', getString('pref-lastIndexedLine', { date: stats.lastIndexed }));

      // Populate legacy compatibility fields without making their unlabeled
      // spans visible in the current status-card layout.
      const durationLabel = doc.getElementById('zotseek-stat-duration-label');
      const durationValue = doc.getElementById('zotseek-stat-duration');
      if (stats.lastIndexDuration) {
        setText('zotseek-stat-duration', stats.lastIndexDuration);
      }
      if (durationLabel) durationLabel.style.display = 'none';
      if (durationValue) durationValue.style.display = 'none';

      // Handle indexed mode display and mismatch warning
      const indexedModeLabel = doc.getElementById('zotseek-stat-indexedmode-label');
      const indexedModeValue = doc.getElementById('zotseek-stat-indexedmode');
      const warningBox = doc.getElementById('zotseek-indexmode-warning');

      if (stats.indexedMode) {
        const rawCurrentMode = Z.Prefs.get('zotseek.indexingMode', true);
        const currentMode: CanonicalIndexingMode = normalizeCurrentIndexingMode(rawCurrentMode);
        const storedIndexingMode = String(stats.indexedMode);
        const indexedModeDisplay = isCanonicalIndexingMode(storedIndexingMode)
          ? getIndexingModeLabel(storedIndexingMode)
          : storedIndexingMode;
        const currentModeLabel = getIndexingModeLabel(currentMode);

        setText('zotseek-stat-indexedmode', indexedModeDisplay);
        if (indexedModeLabel) indexedModeLabel.style.display = 'none';
        if (indexedModeValue) indexedModeValue.style.display = 'none';

        if (warningBox) {
          if (hasIndexingModeMismatch(
            storedIndexingMode,
            currentMode,
            stats.indexedPapers,
          )) {
            // Show warning - there's a mismatch
            warningBox.style.display = 'block';
            setText(
              'zotseek-indexmode-warning-description',
              getString('pref-indexModeMismatchDesc', {
                indexedMode: indexedModeDisplay,
                currentMode: currentModeLabel,
              }),
            );
            setText('zotseek-indexmode-warning-action', getString('pref-indexModeMismatchAction', {
              currentMode: currentModeLabel,
            }));
          } else {
            // Hide warning - modes match or no papers indexed
            warningBox.style.display = 'none';
          }
        }
      } else {
        // No indexed mode stored (old index)
        if (indexedModeLabel) indexedModeLabel.style.display = 'none';
        if (indexedModeValue) indexedModeValue.style.display = 'none';
        if (warningBox) warningBox.style.display = 'none';
      }

      this.logger.debug('Stats loaded successfully');
    } catch (error) {
      setText('zotseek-stat-papers', 'Error');
      this.logger.error(`Failed to load stats: ${error}`);
    }
  }

  /**
   * Clear the index
   */
  private async clearIndex(): Promise<void> {
    const Z = getZotero();
    if (Z?.ZotSeek) {
      await Z.ZotSeek.clearIndex();
      // Refresh stats after clearing
      await this.loadStatsAndCheckMismatch();
    }
  }

  /**
   * Rebuild the index
   */
  private async rebuildIndex(): Promise<void> {
    const Z = getZotero();
    if (Z?.ZotSeek) {
      await Z.ZotSeek.rebuildIndex();
      // Stats will be refreshed after rebuild completes
    }
  }

  /**
   * Update the index
   */
  private updateIndex(): void {
    const Z = getZotero();
    if (Z?.ZotSeek) {
      Z.ZotSeek.indexLibrary();
      // Stats will be refreshed after indexing completes
    }
  }

  /**
   * Compact the database to reclaim space
   */
  async compactDatabase(): Promise<void> {
    if (!this.window) return;
    const Z = (this.window as any).Zotero;
    if (!Z?.ZotSeek?.compactDatabase) return;

    try {
      const result = await Z.ZotSeek.compactDatabase();
      // Show success as a brief progress window
      const pw = createDesktopProgressWindow();
      pw.changeHeadline(getString('pref-compacted'));
      pw.addDescription(result);
      pw.show();
      pw.startCloseTimer(4000);
      // Refresh stats to show new size and clear the "reclaim X MB" hint
      await this.loadStatsAndCheckMismatch();
      await this.loadCompactionInfo();
    } catch (e: any) {
      const pw = createDesktopProgressWindow();
      pw.changeHeadline(getString('pref-compactionFailed'));
      this.logger.error('Database compaction failed', e);
      pw.addDescription(getString(e?.code === 'INDEX_BUSY' ? 'indexing-alreadyInProgress' : 'pref-compactionError'));
      pw.show();
      pw.startCloseTimer(4000);
    }
  }

  /**
   * Update the Compact Database button label with the current reclaimable
   * space, so users can see when compaction is worthwhile without clicking.
   * SQLite leaves freed pages inside the file after DROP/DELETE — those
   * pages accumulate after migrations and orphan purges, then go away on
   * VACUUM.
   */
  async loadCompactionInfo(): Promise<void> {
    if (!this.window) return;
    const Z = (this.window as any).Zotero;
    const doc = this.window.document;
    const btn = doc.getElementById('zotseek-compact-db');
    if (!btn) return;
    let bytes = 0;
    try {
      bytes = Number(await Z?.ZotSeek?.getReclaimableBytes?.()) || 0;
    } catch (e: any) {
      this.logger.warn(`loadCompactionInfo failed: ${e?.message || e}`);
    }
    // Only show the estimate when compaction can reclaim meaningful space.
    const mb = bytes / (1024 * 1024);
    if (mb < 10) {
      (doc as any).l10n.setAttributes(btn, 'zotseek-pref-compactDatabase');
      return;
    }
    const amount = mb >= 1024 ? mb / 1024 : mb;
    const size = new Intl.NumberFormat(undefined, {
      maximumFractionDigits: mb >= 1024 ? 1 : 0,
      minimumFractionDigits: mb >= 1024 ? 1 : 0,
    }).format(amount) + (mb >= 1024 ? ' GB' : ' MB');
    (doc as any).l10n.setAttributes(btn, 'zotseek-pref-compactDatabaseReclaim', { size });
    this.logger.debug(`Reclaimable space: ${size}`);
  }

  /**
   * Helper to set menulist value
   */
  private setMenulistValue(menulistId: string, value: any): void {
    if (!this.window) return;
    const menulist = this.window.document.getElementById(menulistId) as any;
    if (!menulist) return;

    const strValue = String(value);
    const menupopup = menulist.querySelector('menupopup');
    if (menupopup) {
      const items = menupopup.querySelectorAll('menuitem');
      for (let i = 0; i < items.length; i++) {
        if (items[i].getAttribute('value') === strValue) {
          menulist.selectedIndex = i;
          break;
        }
      }
    }
  }

  /**
   * Helper to set input value
   */
  private setInputValue(inputId: string, value: any): void {
    if (!this.window) return;
    const input = this.window.document.getElementById(inputId) as HTMLInputElement;
    if (input && value !== undefined) {
      input.value = String(value);
    }
  }

  /**
   * Helper to set checkbox value
   */
  private setCheckboxValue(checkboxId: string, checked: boolean): void {
    if (!this.window) return;
    const checkbox = this.window.document.getElementById(checkboxId) as any;
    if (checkbox) {
      checkbox.checked = checked;
    }
  }

  /**
   * Show/hide the MCP server info box and warning based on enabled state
   * and whether Zotero's local HTTP server is active.
   */
  private updateMcpServerVisibility(enabled: boolean): void {
    if (!this.window) return;
    const doc = this.window.document;
    const infoDiv = doc.getElementById('zotseek-mcpserver-info') as HTMLElement | null;
    const warningEl = doc.getElementById('zotseek-mcpserver-warning') as HTMLElement | null;
    const cmdEl = doc.getElementById('zotseek-mcpserver-command') as HTMLElement | null;

    if (!enabled) {
      if (infoDiv) infoDiv.style.display = 'none';
      if (warningEl) warningEl.style.display = 'none';
      return;
    }

    // Check if Zotero's local HTTP server is running
    const Z = getZotero();
    let port: number | undefined;
    try { port = Z?.Server?.port; } catch { /* Zotero's HTTP server is disabled. */ }

    if (port) {
      if (infoDiv) infoDiv.style.display = 'block';
      if (warningEl) warningEl.style.display = 'none';
      if (cmdEl) {
        cmdEl.textContent = `claude mcp add --transport http --scope user zotseek http://localhost:${port}/zotseek/mcp`;
      }
    } else {
      if (infoDiv) infoDiv.style.display = 'none';
      if (warningEl) warningEl.style.display = 'block';
    }
  }

  /**
   * Clean up when preference pane is closed
   */
  destroy(): void {
    teardownPrefsGroupSearchSync();
    this.window = null;
    this.logger.info('Preference pane destroyed');
  }
}

// Create singleton instance
export const preferencesManager = new PreferencesManager();
