export const CLOUD_DISCLOSURE_REQUIRED = 'CLOUD_DISCLOSURE_REQUIRED';
export const CLOUD_DISCLOSURE_MESSAGE = 'Confirm the current Cloud endpoint in ZotSeek settings.';

export class CloudDisclosureRequiredError extends Error {
  readonly code = CLOUD_DISCLOSURE_REQUIRED;

  constructor() {
    super(CLOUD_DISCLOSURE_MESSAGE);
  }
}

export function isCloudDisclosureRequired(error: unknown): error is { code: typeof CLOUD_DISCLOSURE_REQUIRED } {
  return !!error && typeof error === 'object' && 'code' in error && error.code === CLOUD_DISCLOSURE_REQUIRED;
}
