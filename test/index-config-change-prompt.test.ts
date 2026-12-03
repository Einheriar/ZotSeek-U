import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { openIndexConfirmationPrompt } from '../src/ui/index-config-change-prompt';

const buttonConstants = {
  BUTTON_POS_0: 1,
  BUTTON_POS_1: 256,
  BUTTON_POS_1_DEFAULT: 1 << 24,
  BUTTON_TITLE_IS_STRING: 127,
};

describe('localized index confirmation prompt', () => {
  test('passes localized action and cancel labels to confirmEx', () => {
    let args: unknown[] = [];
    const confirmed = openIndexConfirmationPrompt(
      { ...buttonConstants, confirmEx: (...received: unknown[]) => { args = received; return 0; } },
      {},
      'title',
      'message',
      'action-label',
      'cancel-label',
    );

    assert.equal(confirmed, true);
    assert.equal(args[4], 'action-label');
    assert.equal(args[5], 'cancel-label');
    assert.equal(args[6], null);
  });

  test('can default to the safe button for a full rebuild', () => {
    let flags = 0;
    const confirmed = openIndexConfirmationPrompt(
      {
        ...buttonConstants,
        confirmEx: (_window, _title, _message, buttonFlags) => {
          flags = buttonFlags;
          return 1;
        },
      },
      {},
      'Rebuild index',
      'scope',
      'Rebuild',
      'Cancel',
      true,
    );
    assert.equal(flags & buttonConstants.BUTTON_POS_1_DEFAULT, buttonConstants.BUTTON_POS_1_DEFAULT);
    assert.equal(confirmed, false);
  });

  test('treats cancel, Escape, close, and a missing prompt service as cancellation', () => {
    [1, -1, 2].forEach(result => {
      assert.equal(
        openIndexConfirmationPrompt(
          { ...buttonConstants, confirmEx: () => result },
          {}, 'title', 'message', 'action', 'cancel',
        ),
        false,
      );
    });
    assert.equal(
      openIndexConfirmationPrompt(undefined, {}, 'title', 'message', 'action', 'cancel'),
      false,
    );
  });

  test('falls back to the legacy boolean confirm result', () => {
    assert.equal(
      openIndexConfirmationPrompt(
        { confirm: () => true }, {}, 'title', 'message', 'action', 'cancel',
      ),
      true,
    );
    assert.equal(
      openIndexConfirmationPrompt(
        { confirm: () => false }, {}, 'title', 'message', 'action', 'cancel',
      ),
      false,
    );
  });
});
