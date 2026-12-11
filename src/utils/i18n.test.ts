import test from 'node:test';
import assert from 'node:assert/strict';
import { getCopy, LOCALE_OPTIONS, resolveLocale } from './i18n';

test('resolveLocale resolves ka, en, ru and defaults safely to ka', () => {
  assert.equal(resolveLocale('ka'), 'ka');
  assert.equal(resolveLocale('en'), 'en');
  assert.equal(resolveLocale('ru'), 'ru');
  assert.equal(resolveLocale('fr'), 'ka');
  assert.equal(resolveLocale(null), 'ka');
});

test('getCopy returns localized strings for all 3 supported languages', () => {
  assert.equal(LOCALE_OPTIONS.length, 3);
  assert.equal(getCopy('ka').greeting, 'რით შემიძლია დაგეხმარო?');
  assert.equal(getCopy('en').greeting, 'How can I help you?');
  assert.equal(getCopy('ru').greeting, 'Чем я могу вам помочь?');
});
