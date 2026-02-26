/**
 * Create/Edit Article Page – Polished form with Quill editor + AI tools
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api from '../services/api';
import { improveContent, summarizeContent, suggestTags as suggestTagsApi } from '../services/aiApi';

const AI_ACTIONS = [
  { value: 'rewrite',       label: '✍️  Rewrite' },
  { value: 'grammar',       label: '📝 Fix Grammar' },
  { value: 'concise',       label: '✂️  Make Concise' },
  { value: 'suggest-title', label: '💡 Suggest Title' },
];

export default function ArticleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;
  const dropdownRef = useRef(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiTarget, setAiTarget] = useState(null);
  const [showAiDropdown, setShowAiDropdown] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowAiDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNew && id) {
      api.get(`/articles/${id}`)
        .then((r) => {
          const a = r.data.article;
          setTitle(a.title || '');
          setContent(a.content || '');
          setSummary(a.summary || '');
          setCategoryId(a.category?.id ? String(a.category.id) : '');
          setTagsStr(Array.isArray(a.tags) ? a.tags.join(', ') : '');
        })
        .catch(() => setError('Failed to load article'))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const handleImprove = async (action) => {
    setShowAiDropdown(false);
    const targetContent = action === 'suggest-title' ? title : content;
    if (!targetContent.trim()) {
      setError(action === 'suggest-title' ? 'Enter a title first.' : 'Add some content first.');
      return;
    }
    setAiLoading(true);
    setAiOpen(true);
    setAiResult('');
    setAiTarget(action === 'suggest-title' ? 'title' : 'content');
    try {
      const data = await improveContent(targetContent, action);
      setAiResult(data.improvedText || '');
    } catch (err) {
      setAiResult('');
      setError(err.response?.data?.error || 'AI request failed');
      setAiOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  const acceptAiResult = () => {
    if (aiTarget === 'title') setTitle(aiResult);
    else if (aiTarget === 'summary') setSummary(aiResult);
    else if (aiTarget === 'tags') setTagsStr((prev) => (prev ? `${prev}, ${aiResult}` : aiResult));
    else setContent(aiResult);
    setAiOpen(false);
    setAiResult('');
  };

  const handleSuggestTags = async () => {
    if (!content.trim()) { setError('Add some content first.'); return; }
    setError('');
    setAiLoading(true);
    setAiOpen(true);
    setAiResult('');
    setAiTarget('tags');
    try {
      const data = await suggestTagsApi(content);
      const suggested = (data.tags || []).join(', ');
      setAiResult(suggested);
    } catch (err) {
      setAiResult('');
      setError(err.response?.data?.error || err.message || 'Tag suggestion failed');
      setAiOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSummarize = async () => {
    if (!content.trim()) { setError('Add some content first.'); return; }
    setError('');
    setAiLoading(true);
    setAiOpen(true);
    setAiResult('');
    setAiTarget('summary');
    try {
      const data = await summarizeContent(content);
      setAiResult(data.summary || '');
    } catch (err) {
      setAiResult('');
      setError(err.response?.data?.error || err.message || 'Summarize failed');
      setAiOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim())   { setError('Title is required'); return; }
    if (!content.trim()) { setError('Content is required'); return; }
    if (!categoryId)     { setError('Please select a category'); return; }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        content,
        summary: summary.trim() || undefined,
        category_id: parseInt(categoryId, 10),
        tags: tagsStr.trim() || undefined,
      };
      if (isNew) {
        const { data } = await api.post('/articles', payload);
        navigate(`/article/${data.article.id}`);
      } else {
        await api.put(`/articles/${id}`, payload);
        navigate(`/article/${id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-wrap"><span className="spinner" /> Loading…</div>;

  return (
    <div className="container">
      {/* Header */}
      <div className="edit-header">
        <Link to={isNew ? '/' : `/article/${id}`} className="back-link">← Back</Link>
        <h1>{isNew ? 'New Article' : 'Edit Article'}</h1>
      </div>

      {error && <div className="error-msg">⚠ {error}</div>}

      <div
        style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'clamp(1.25rem, 4vw, 2rem)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <form onSubmit={handleSubmit} noValidate>

          {/* Title */}
          <div className="form-group">
            <label htmlFor="art-title">Title</label>
            <input
              id="art-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your article a compelling title…"
            />
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="art-cat">Category</label>
            <select
              id="art-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={{ maxWidth: 300 }}
            >
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Content + AI toolbar */}
          <div className="form-group">
            <label>Content</label>
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              placeholder="Write your article here…"
            />
            {/* AI actions */}
            <div className="edit-actions" style={{ marginTop: '.75rem' }}>
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowAiDropdown((v) => !v)}
                  disabled={aiLoading}
                  style={{ fontSize: '.8125rem', padding: '.4rem .85rem' }}
                >
                  ✨ Improve with AI {aiLoading ? '…' : '▾'}
                </button>
                {showAiDropdown && (
                  <div className="ai-dropdown">
                    {AI_ACTIONS.map((a) => (
                      <button key={a.value} type="button" onClick={() => handleImprove(a.value)}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={handleSummarize}
                disabled={aiLoading}
                style={{ fontSize: '.8125rem', padding: '.4rem .85rem' }}
              >
                📄 Summarize
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={handleSuggestTags}
                disabled={aiLoading}
                style={{ fontSize: '.8125rem', padding: '.4rem .85rem' }}
              >
                🏷 Suggest Tags
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="form-group">
            <label htmlFor="art-summary">Summary <span style={{ fontWeight: 400, textTransform: 'none', color: 'var(--muted)' }}>(optional)</span></label>
            <input
              id="art-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A short summary shown in article cards…"
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label htmlFor="art-tags">Tags <span style={{ fontWeight: 400, textTransform: 'none', color: 'var(--muted)' }}>(comma-separated)</span></label>
            <input
              id="art-tags"
              type="text"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="e.g. javascript, react, webdev"
            />
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <button type="submit" disabled={saving} style={{ padding: '.6rem 1.75rem' }}>
              {saving ? 'Saving…' : isNew ? 'Publish Article' : 'Update Article'}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => navigate(isNew ? '/' : `/article/${id}`)}
              style={{ padding: '.6rem 1.25rem' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* AI Modal */}
      {aiOpen && (
        <div
          className="modal-backdrop"
          onClick={() => !aiLoading && setAiOpen(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '1rem' }}>
              {aiTarget === 'tags' ? '🏷 Suggested Tags' : aiTarget === 'summary' ? '📄 Summary' : '✨ AI Suggestion'}
            </h3>
            {aiLoading ? (
              <div className="loading-wrap" style={{ padding: '2rem 0' }}>
                <span className="spinner" /> Generating…
              </div>
            ) : (
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'var(--font-body)',
                  fontSize: '.9375rem',
                  lineHeight: 1.65,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '1rem',
                  maxHeight: '40vh',
                  overflow: 'auto',
                }}
              >
                {aiResult}
              </pre>
            )}
            <div style={{ display: 'flex', gap: '.625rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={acceptAiResult}
                disabled={aiLoading || !aiResult}
                style={{ padding: '.55rem 1.25rem' }}
              >
                ✓ Accept
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => { setAiOpen(false); setAiResult(''); }}
                disabled={aiLoading}
                style={{ padding: '.55rem 1.25rem' }}
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
