/**
 * ArticleCard Component – Polished card with hover effect
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function ArticleCard({ article }) {
  const { id, title, summary, author, category, created_at } = article;
  const date = created_at
    ? new Date(created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : '';

  return (
    <Link to={`/article/${id}`} className="article-card">
      <h3 className="article-card-title">{title}</h3>
      {summary && <p className="article-card-summary">{summary}</p>}
      <div className="article-card-meta">
        {category?.name && <span className="article-card-cat">{category.name}</span>}
        {author?.name && (
          <>
            {category?.name && <span className="article-card-dot">·</span>}
            <span>{author.name}</span>
          </>
        )}
        {date && (
          <>
            <span className="article-card-dot">·</span>
            <span>{date}</span>
          </>
        )}
      </div>
    </Link>
  );
}
