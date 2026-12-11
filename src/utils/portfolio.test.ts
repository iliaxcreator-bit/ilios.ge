import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCoverStageRect,
  PORTFOLIO_ITEMS,
  resolvePortfolioItem,
} from './portfolio';

test('computeCoverStageRect matches CSS object-cover geometry for narrower viewports', () => {
  const rect = computeCoverStageRect(1440, 900, 16 / 9, 0.5, 0.36);
  assert.equal(rect.height, 900);
  assert.equal(rect.width, 1600);
  assert.equal(rect.left, -80);
  assert.equal(rect.top, 0);
});

test('computeCoverStageRect matches CSS object-cover geometry for wider viewports', () => {
  const rect = computeCoverStageRect(1920, 900, 16 / 9, 0.5, 0.36);
  assert.equal(rect.width, 1920);
  assert.equal(rect.height, 1080);
  assert.equal(rect.left, 0);
  assert.ok(Math.abs(rect.top - (900 - 1080) * 0.36) < 1e-9);
});

test('computeCoverStageRect guards against invalid dimensions', () => {
  assert.deepEqual(computeCoverStageRect(0, 900), {
    width: 0,
    height: 0,
    left: 0,
    top: 0,
  });
});

test('resolvePortfolioItem finds items by id or screenId and falls back safely', () => {
  assert.equal(resolvePortfolioItem('left-wall').id, 'ai-motion-systems');
  assert.equal(resolvePortfolioItem('right-portrait').screenId, 'right-portrait');
  assert.equal(resolvePortfolioItem('unknown').id, PORTFOLIO_ITEMS[0].id);
  assert.equal(PORTFOLIO_ITEMS.length, 4);
});
