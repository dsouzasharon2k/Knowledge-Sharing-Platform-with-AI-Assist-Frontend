/**
 * Navbar Component – Responsive, mobile-first, with hamburger drawer
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch (_) {}
    logout();
    navigate('/');
  };

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <nav className="kp-nav">
        <Link to="/" className="kp-brand">
          <span className="kp-brand-mark">K</span>
          <span className="kp-brand-name">Knowledge</span>
        </Link>

        {/* Desktop links */}
        <div className="kp-nav-links">
          <Link to="/" className={`kp-nav-link${isActive('/') ? ' active' : ''}`}>Home</Link>
          {user ? (
            <>
              <Link to="/new" className={`kp-nav-link${isActive('/new') ? ' active' : ''}`}>New Article</Link>
              <Link to="/dashboard" className={`kp-nav-link${isActive('/dashboard') ? ' active' : ''}`}>My Articles</Link>
              <span className="kp-user-chip">{user.username}</span>
              <button type="button" className="btn-ghost kp-logout-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className={`kp-nav-link${isActive('/login') ? ' active' : ''}`}>Login</Link>
              <Link to="/signup" className="kp-cta-btn">Sign up</Link>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button
          type="button"
          className="kp-hamburger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className={`kp-bar${menuOpen ? ' r1' : ''}`} />
          <span className={`kp-bar${menuOpen ? ' r2' : ''}`} />
          <span className={`kp-bar${menuOpen ? ' r3' : ''}`} />
        </button>
      </nav>

      {/* Mobile backdrop + drawer */}
      {menuOpen && (
        <div className="kp-backdrop" onClick={() => setMenuOpen(false)}>
          <div className="kp-drawer" onClick={(e) => e.stopPropagation()}>
            {user && (
              <div className="kp-drawer-header">
                <span className="kp-avatar">{user.username[0].toUpperCase()}</span>
                <div>
                  <div className="kp-drawer-name">{user.username}</div>
                  <div className="kp-drawer-sub">Signed in</div>
                </div>
              </div>
            )}
            <div className="kp-drawer-body">
              <Link to="/" className={`kp-dlink${isActive('/') ? ' active' : ''}`}>Home</Link>
              {user ? (
                <>
                  <Link to="/new" className={`kp-dlink${isActive('/new') ? ' active' : ''}`}>✏️&nbsp; New Article</Link>
                  <Link to="/dashboard" className={`kp-dlink${isActive('/dashboard') ? ' active' : ''}`}>📄&nbsp; My Articles</Link>
                  <button type="button" className="kp-drawer-logout" onClick={handleLogout}>Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className={`kp-dlink${isActive('/login') ? ' active' : ''}`}>Login</Link>
                  <Link to="/signup" className="kp-dlink kp-dlink-accent">Sign up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
