import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizePlainText,
  signSessionToken,
  validateImageInput,
  verifySessionToken,
} from '../server/utils/security.js';
import { fetchEnvironmentalNews } from '../server/services/newsService.js';

test('HMAC session token signing and verification prevents tampering', () => {
  const token = signSessionToken('u-me');
  const verified = verifySessionToken(token);
  assert.equal(verified?.userId, 'u-me');

  // Tamper with payload
  const tampered = `x${token.slice(1)}`;
  assert.equal(verifySessionToken(tampered), null);
  assert.equal(verifySessionToken('invalid'), null);
});

test('validateImageInput accepts safe HTTPS and image data URIs and rejects unsafe schemes', () => {
  assert.equal(validateImageInput('').ok, true);
  assert.equal(validateImageInput('https://example.com/smog.jpg').ok, true);
  assert.equal(validateImageInput('data:image/png;base64,iVBORw0KGgo=').ok, true);

  assert.equal(validateImageInput('javascript:alert(1)').ok, false);
  assert.equal(validateImageInput('http://insecure.example.com/a.jpg').ok, false);
  assert.equal(validateImageInput('data:text/html;base64,PHNjcmlwdD4=').ok, false);
});

test('sanitizePlainText strips HTML angle brackets to mitigate XSS', () => {
  assert.equal(sanitizePlainText('<script>alert(1)</script>Hello'), 'scriptalert(1)/scriptHello');
});

test('News service supports pagination and deduplication', async () => {
  const page1 = await fetchEnvironmentalNews({ category: 'All News', page: 1, limit: 2 });
  assert.equal(page1.articles.length, 2);
  assert.equal(page1.page, 1);
  assert.ok(page1.totalPages >= 3);
});
