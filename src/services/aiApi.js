/**
 * @file aiApi.js
 * @description Client calls for AI endpoints: improve, summarize, suggest-tags.
 */

import api from './api';

/**
 * Improve content by action. Returns { improvedText }.
 * @param {string} content
 * @param {string} action - rewrite | grammar | concise | suggest-title
 */
export function improveContent(content, action) {
  return api.post('/ai/improve', { content, action }).then((r) => r.data);
}

/**
 * Summarize content. Returns { summary }.
 * @param {string} content
 */
export function summarizeContent(content) {
  return api.post('/ai/summarize', { content }).then((r) => r.data);
}

/**
 * Suggest tags. Returns { tags: string[] }.
 * @param {string} content
 */
export function suggestTags(content) {
  return api.post('/ai/suggest-tags', { content }).then((r) => r.data);
}
