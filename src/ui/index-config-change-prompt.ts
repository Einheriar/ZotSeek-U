interface PromptServiceLike {
  BUTTON_POS_0?: number;
  BUTTON_POS_1?: number;
  BUTTON_POS_1_DEFAULT?: number;
  BUTTON_TITLE_IS_STRING?: number;
  confirm?: (parent: unknown, title: string, message: string) => boolean;
  confirmEx?: (
    parent: unknown,
    title: string,
    message: string,
    buttonFlags: number,
    button0Title: string,
    button1Title: string,
    button2Title: string | null,
    checkMessage: string | null,
    checkState: { value: boolean },
  ) => number;
}

function twoButtonFlags(promptService: PromptServiceLike): number {
  const position0 = promptService.BUTTON_POS_0 ?? 1;
  const position1 = promptService.BUTTON_POS_1 ?? 256;
  const stringTitle = promptService.BUTTON_TITLE_IS_STRING ?? 127;
  return position0 * stringTitle + position1 * stringTitle;
}

/** Use action-specific localized labels instead of platform-default OK/Cancel. */
export function openIndexConfirmationPrompt(
  promptService: PromptServiceLike | null | undefined,
  win: unknown,
  title: string,
  message: string,
  confirmLabel: string,
  cancelLabel: string,
  defaultToCancel = false,
): boolean {
  if (typeof promptService?.confirmEx === 'function') {
    const defaultFlag = defaultToCancel ? (promptService.BUTTON_POS_1_DEFAULT ?? (1 << 24)) : 0;
    return promptService.confirmEx(
      win,
      title,
      message,
      twoButtonFlags(promptService) | defaultFlag,
      confirmLabel,
      cancelLabel,
      null,
      null,
      { value: false },
    ) === 0;
  }

  // Older prompt implementations may not support custom labels or defaults.
  return typeof promptService?.confirm === 'function'
    ? promptService.confirm(win, title, message)
    : false;
}
