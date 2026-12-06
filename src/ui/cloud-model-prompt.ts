/** Small prompt adapters for Cloud consent and password-style BYOK entry. */

declare const ChromeUtils: any;
declare const Services: any;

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
