import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  confirmCloudDisclosure,
  promptForCloudApiKey,
  promptForCloudProvider,
  type PromptServiceLike,
} from '../src/ui/cloud-model-prompt';

function prompt(overrides: Partial<PromptServiceLike> = {}): PromptServiceLike {
  return {
    confirm: () => true,
    promptPassword: (_parent, _title, _message, value) => {
      value.value = ' key-from-dialog ';
      return true;
    },
    ...overrides,
  };
}

describe('cloud model prompts', () => {
  const labels = { title: 'Choose provider', message: 'Pick a service', custom: 'Localized Custom' };

  test('offers all providers with Bailian first for a fresh configuration', () => {
    const parent = {};
    const result = promptForCloudProvider({
      select: (window, title, message, choices, selected) => {
        assert.equal(window, parent);
        assert.equal(title, 'Choose provider');
        assert.equal(message, 'Pick a service');
        assert.deepEqual(choices, ['Alibaba Bailian', 'OpenAI', 'Google Gemini API', 'Localized Custom']);
        selected.value = 2;
        return true;
      },
    }, parent, labels, 'alibaba-bailian');
    assert.equal(result, 'google-gemini-api');
  });

  test('preselects the saved provider and keeps the other providers available', () => {
    const result = promptForCloudProvider({
      select: (_parent, _title, _message, choices, selected) => {
        assert.deepEqual(choices, ['OpenAI', 'Alibaba Bailian', 'Google Gemini API', 'Localized Custom']);
        selected.value = 0;
        return true;
      },
    }, null, labels, 'openai');
    assert.equal(result, 'openai');
  });

  test('cancellation or an invalid or missing selection does not choose a provider', () => {
    for (const [accepted, index] of [[false, 0], [true, -1], [true, 4]] as const) {
      const result = promptForCloudProvider({
        select: (_parent, _title, _message, _choices, selected) => {
          selected.value = index;
          return accepted;
        },
      }, null, labels, 'alibaba-bailian');
      assert.equal(result, null);
    }
  });

  test('returns the explicit consent decision', () => {
    assert.equal(confirmCloudDisclosure(prompt(), null, 'title', 'message'), true);
    assert.equal(confirmCloudDisclosure(prompt({ confirm: () => false }), null, 'title', 'message'), false);
  });

  test('uses password input and never accepts an empty key', () => {
    assert.equal(promptForCloudApiKey(prompt(), null, 'title', 'message'), 'key-from-dialog');
    assert.equal(promptForCloudApiKey(prompt({ promptPassword: () => false }), null, 'title', 'message'), null);
    assert.equal(promptForCloudApiKey(prompt({
      promptPassword: (_parent, _title, _message, value) => {
        value.value = '   ';
        return true;
      },
    }), null, 'title', 'message'), null);
  });
});
