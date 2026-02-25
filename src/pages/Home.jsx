/**
 * Home Page – Responsive article listing with search + category filter
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ArticleCard from '../components/ArticleCard';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setSearchLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (categoryId) params.set('category', categoryId);
    const url = params.toString() ? `/articles/search?${params}` : '/articles';
    api
      .get(url)
      .then((r) => setArticles(r.data.articles || []))
      .catch(() => setArticles([]))
      .finally(() => { setLoading(false); setSearchLoading(false); });
  }, [query, categoryId]);

  const busy = loading || searchLoading;

  return (
    <div className="container">
      {/* Hero header */}
      <div className="home-hero">
        <h1>Articles</h1>
        <p className="home-subtitle">Discover knowledge shared by the community</p>
      </div>

      {/* Search + filter */}
      <div className="search-bar">
        <input
          type="search"
          placeholder="Search by title, content or tags…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search articles"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Results */}
      {busy ? (
        <div className="loading-wrap"><span className="spinner" /> Loading…</div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p>No articles found.{query || categoryId ? ' Try adjusting your search.' : ''}</p>
        </div>
      ) : (
        <div className="articles-grid">
          {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      )}
    </div>
  );
}
