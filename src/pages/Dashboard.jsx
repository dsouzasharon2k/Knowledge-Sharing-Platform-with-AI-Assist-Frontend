/**
 * User Dashboard Page – List of user's articles with edit/delete
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api
      .get('/articles/my')
      .then((r) => setArticles(r.data.articles || []))
      .catch(() => setError('Failed to load your articles'))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.delete(`/articles/${id}`);
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  if (loading) return <div className="loading-wrap"><span className="spinner" /> Loading…</div>;

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>My Articles</h1>
          {articles.length > 0 && (
            <p style={{ color: 'var(--muted)', margin: 0, fontSize: '.9rem' }}>
              {articles.length} article{articles.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link to="/new" style={{ textDecoration: 'none' }}>
          <button type="button">✏️ New Article</button>
        </Link>
      </div>

      {error && <div className="error-msg">⚠ {error}</div>}

      {articles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <p>You have no articles yet.</p>
          <Link to="/new"><button type="button" style={{ marginTop: '.5rem' }}>Create your first article</button></Link>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {articles.map((a) => (
            <li key={a.id} className="dashboard-item">
              <div className="dashboard-item-info">
                <Link
                  to={`/article/${a.id}`}
                  className="dashboard-item-title"
                  style={{ color: 'var(--text)', textDecoration: 'none', display: 'block' }}
                >
                  {a.title}
                </Link>
                <div className="dashboard-item-meta">
                  {a.category?.name && <span className="article-card-cat">{a.category.name}</span>}
                  {a.created_at && (
                    <span>
                      {a.category?.name ? ' · ' : ''}
                      {new Date(a.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
              <div className="dashboard-item-actions">
                <Link to={`/edit/${a.id}`} style={{ textDecoration: 'none' }}>
                  <button type="button" className="btn-ghost" style={{ fontSize: '.8125rem', padding: '.35rem .8rem' }}>
                    Edit
                  </button>
                </Link>
                <button
                  type="button"
                  className="btn-danger"
                  style={{ fontSize: '.8125rem', padding: '.35rem .8rem' }}
                  onClick={() => handleDelete(a.id, a.title)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
