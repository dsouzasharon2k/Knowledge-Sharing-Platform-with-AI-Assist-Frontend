/**
 * @file aiApi.js
 * @description Client calls for AI endpoints: improve, summarize, suggest-tags.
 */

import api from './api';

// AI requests can be slow (Gemini); timeout after 60s so UI doesn't hang
const AI_TIMEOUT_MS = 60000;

/**
 * Improve content by action. Returns { improvedText }.
 * @param {string} content
 * @param {string} action - rewrite | grammar | concise | suggest-title
 */
export function improveContent(content, action) {
  return api.post('/ai/improve', { content, action }, { timeout: AI_TIMEOUT_MS }).then((r) => r.data);
}

/**
 * Summarize content. Returns { summary }.
 * @param {string} content
 */
export function summarizeContent(content) {
  return api.post('/ai/summarize', { content }, { timeout: AI_TIMEOUT_MS }).then((r) => r.data);
}

/**
 * Suggest tags. Returns { tags: string[] }.
 * @param {string} content
 */
export function suggestTags(content) {
  return api.post('/ai/suggest-tags', { content }, { timeout: AI_TIMEOUT_MS }).then((r) => r.data);
}
