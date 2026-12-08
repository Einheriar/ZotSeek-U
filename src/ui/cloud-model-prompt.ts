/** Small prompt adapters for Cloud provider selection, consent and BYOK entry. */
import { CLOUD_PROVIDER_OPTIONS, type CloudProviderId } from '../core/cloud-model-config';

declare const ChromeUtils: any;
declare const Services: any;

interface ProviderSelectPrompt {
  select(parent: unknown, title: string, message: string, labels: string[], selected: { value: number }): boolean;
}

export function promptForCloudProvider(
  prompt: ProviderSelectPrompt,
  parent: unknown,
  labels: { title: string; message: string; custom: string },
  current: CloudProviderId,
): CloudProviderId | null {
  // Gecko preselects the first row. Keep the user's current choice first.
  const options = [
    ...CLOUD_PROVIDER_OPTIONS.filter(option => option.id === current),
    ...CLOUD_PROVIDER_OPTIONS.filter(option => option.id !== current),
  ];
  const selected = { value: -1 };
  const choices = options.map(option => option.id === 'custom-openai-compatible' ? labels.custom : option.label);
  if (!prompt.select(parent, labels.title, labels.message, choices, selected)) return null;
  return options[selected.value]?.id ?? null;
}

export interface PromptServiceLike {
  confirm(parent: unknown, title: string, message: string): boolean;
  promptPassword(
    parent: unknown,
    title: string,
    message: string,
    value: { value: string },
    checkMessage: string | null,
    checkState: { value: boolean } | null,
  ): boolean;
}

export function confirmCloudDisclosure(
  prompt: PromptServiceLike,
  parent: unknown,
  title: string,
  message: string,
): boolean {
  return prompt.confirm(parent, title, message);
}

export function promptForCloudApiKey(
  prompt: PromptServiceLike,
  parent: unknown,
  title: string,
  message: string,
  labels?: { accept: string; cancel: string },
): string | null {
  if (labels && typeof ChromeUtils !== 'undefined') {
    // The authentication prompt hard-codes “Sign in”. Use the same native
    // dialog with a masked field and labels appropriate for saving a key.
    const { PromptUtils } = ChromeUtils.importESModule('resource://gre/modules/PromptUtils.sys.mjs');
    const args = PromptUtils.objectToPropBag({
      promptType: 'promptPassword', title, text: message, pass: '', ok: false,
      button0Label: labels.accept, button1Label: labels.cancel,
    });
    Services.ww.openWindow(parent || Services.ww.activeWindow, 'chrome://global/content/commonDialog.xhtml',
      '_blank', 'centerscreen,chrome,modal,titlebar', args);
    return args.getPropertyAsBool('ok') ? String(args.getPropertyAsAString('pass')).trim() || null : null;
  }
  const value = { value: '' };
  const accepted = prompt.promptPassword(parent, title, message, value, null, null);
  if (!accepted) return null;
  const apiKey = value.value.trim();
  return apiKey || null;
}
