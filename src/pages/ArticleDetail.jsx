/**
 * Article Detail Page – Full article view
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get(`/articles/${id}`)
      .then((r) => setArticle(r.data.article))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load article'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-wrap"><span className="spinner" /> Loading…</div>;
  if (error || !article) {
    return (
      <div className="container">
        <div className="error-msg">⚠ {error || 'Article not found'}</div>
        <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>← Go back</button>
      </div>
    );
  }

  const created = article.created_at
    ? new Date(article.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const updated = article.updated_at
    ? new Date(article.updated_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const showUpdated = updated && updated !== created;

  return (
    <div className="container">
      <Link to="/" className="back-link">← Back to articles</Link>

      <article className="article-detail-card">
        {/* Title */}
        <h1 className="article-detail-title">{article.title}</h1>

        {/* Meta */}
        <div className="article-detail-meta">
          {article.author?.name && <span>By <strong>{article.author.name}</strong></span>}
          {article.category?.name && (
            <>
              <span>·</span>
              <span className="article-card-cat">{article.category.name}</span>
            </>
          )}
          {created && <><span>·</span><span>{created}</span></>}
          {showUpdated && <span style={{ color: 'var(--muted)' }}>(updated {updated})</span>}
        </div>

        {/* Tags */}
        {article.tags?.length > 0 && (
          <div className="article-tags">
            {article.tags.map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        )}

        {/* Content */}
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: article.content || '' }}
        />
      </article>
    </div>
  );
}
