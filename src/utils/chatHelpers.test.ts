import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChatHistory,
  extractPortfolioDirective,
  extractReadableError,
  isPortfolioQuery,
  MAX_PROMPT_LENGTH,
  parseFormattedSegments,
  parseSseChunk,
  resolveExperiencePhase,
  resolveLogoVariantId,
  validatePrompt,
} from './chatHelpers';

test('validatePrompt rejects empty or whitespace-only prompts', () => {
  assert.deepEqual(validatePrompt('   \n\t  ').valid, false);
  assert.equal(validatePrompt('').cleaned, '');
});

test('validatePrompt normalizes whitespace and accepts valid Georgian prompts', () => {
  const result = validatePrompt('  რა   სერვისები   გაქვთ?  ');
  assert.equal(result.valid, true);
  assert.equal(result.cleaned, 'რა სერვისები გაქვთ?');
});

test('validatePrompt enforces maximum length', () => {
  const oversized = 'ა'.repeat(MAX_PROMPT_LENGTH + 10);
  const result = validatePrompt(oversized);
  assert.equal(result.valid, false);
  assert.equal(result.cleaned.length, MAX_PROMPT_LENGTH);
});

test('resolveExperiencePhase transitions smoothly across entrance timeline', () => {
  assert.equal(resolveExperiencePhase(0, 7.5, false), 'entering');
  assert.equal(resolveExperiencePhase(3.0, 7.5, false), 'greeting');
  assert.equal(resolveExperiencePhase(5.2, 7.5, false), 'ready');
  assert.equal(resolveExperiencePhase(0.2, 7.5, true), 'ready');
  assert.equal(resolveExperiencePhase(1.0, 7.5, false, true), 'ready');
});

test('buildChatHistory strips error messages and limits history length', () => {
  const messages = [
    { id: '1', role: 'user' as const, text: 'გამარჯობა' },
    { id: '2', role: 'model' as const, text: 'შეცდომა', isError: true },
    { id: '3', role: 'model' as const, text: 'რით შემიძლია დაგეხმარო?' },
    { id: '4', role: 'user' as const, text: '   ' },
  ];
  assert.deepEqual(buildChatHistory(messages), [
    { role: 'user', text: 'გამარჯობა' },
    { role: 'model', text: 'რით შემიძლია დაგეხმარო?' },
  ]);
});

test('parseSseChunk parses split SSE frames with remainder carry', () => {
  const first = parseSseChunk('data: {"type":"delta","text":"გამარ"}\n\ndata: {"type":"del');
  assert.deepEqual(first.events, [{ type: 'delta', text: 'გამარ' }]);
  const second = parseSseChunk('ta","text":"ჯობა"}\n\ndata: {"type":"done"}\n\n', first.remainder);
  assert.deepEqual(second.events, [
    { type: 'delta', text: 'ჯობა' },
    { type: 'done' },
  ]);
  assert.equal(second.remainder, '');
});

test('extractReadableError maps 503 and 429 raw errors into friendly Georgian messages', () => {
  const overload = extractReadableError(new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}'));
  assert.equal(overload.includes('{'), false);
  assert.equal(overload.includes('დატვირთულია'), true);

  const quota = extractReadableError(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(quota.includes('ლიმიტი'), true);
});

test('resolveLogoVariantId falls back safely to threshold for unknown values', () => {
  assert.equal(resolveLogoVariantId('eclipse'), 'eclipse');
  assert.equal(resolveLogoVariantId('threshold'), 'threshold');
  assert.equal(resolveLogoVariantId('invalid'), 'threshold');
  assert.equal(resolveLogoVariantId(null), 'threshold');
});

test('parseFormattedSegments converts **bold** spans without leaving raw asterisks', () => {
  const segments = parseFormattedSegments('ჩვენ ვაკეთებთ **Performance Marketing**-ს და **ბრენდინგს**.');
  assert.deepEqual(segments, [
    { text: 'ჩვენ ვაკეთებთ ', bold: false },
    { text: 'Performance Marketing', bold: true },
    { text: '-ს და ', bold: false },
    { text: 'ბრენდინგს', bold: true },
    { text: '.', bold: false },
  ]);
});

test('extractPortfolioDirective strips [[PORTFOLIO]] token and reports presence', () => {
  const withToken = extractPortfolioDirective('აი ჩვენი AI ვიდეოები:\n[[PORTFOLIO]]');
  assert.equal(withToken.hasDirective, true);
  assert.equal(withToken.cleanText, 'აი ჩვენი AI ვიდეოები:');

  const plain = extractPortfolioDirective('ჩვეულებრივი პასუხი');
  assert.equal(plain.hasDirective, false);
  assert.equal(plain.cleanText, 'ჩვეულებრივი პასუხი');
});

test('isPortfolioQuery recognizes Georgian, English, and Russian portfolio requests', () => {
  assert.equal(isPortfolioQuery('მაჩვენე თქვენი პორტფოლიო'), true);
  assert.equal(isPortfolioQuery('რა პორთფოლიო გაქვთ?'), true);
  assert.equal(isPortfolioQuery('Show me your video portfolio'), true);
  assert.equal(isPortfolioQuery('Покажите ваше портфолио и проекты'), true);
  assert.equal(isPortfolioQuery('რა ღირს სერვისი?'), false);
});

test('validatePrompt returns localized error messages for en and ru', () => {
  const enEmpty = validatePrompt('   ', 'en');
  assert.equal(enEmpty.valid, false);
  assert.equal(enEmpty.error, 'Please enter a question before sending.');

  const ruEmpty = validatePrompt('   ', 'ru');
  assert.equal(ruEmpty.valid, false);
  assert.equal(ruEmpty.error, 'Введите вопрос перед отправкой.');
});

