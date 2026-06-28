'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { useAdminAuth } from '../../lib/useAdminAuth';
import { apiFetch } from '../../lib/api';
import styles from './page.module.css';

export default function Admin() {
  const router = useRouter();
  const { authorized, loading, login } = useAdminAuth();
  
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [localLoading, setLocalLoading] = useState(false);

  // If already authorized, redirect to dashboard immediately
  useEffect(() => {
    if (!loading && authorized) {
      router.push('/admin/dashboard');
    }
  }, [loading, authorized, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalLoading(true);
    setErrorMsg('');

    try {
      const data = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      if (data.success && data.token) {
        login(data.token);
      } else {
        setErrorMsg('Authentication failed. No token returned.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not connect to authentication server.');
    } finally {
      setLocalLoading(false);
    }
  };

  if (loading || (authorized && !loading)) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingSpinner}>Redirecting to dashboard...</div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <Navbar onBookOpen={() => router.push('/book')} />

      <main className={styles.loginMain}>
        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <h1 className={styles.loginTitle}>ADMIN PORTAL</h1>
            <p className={styles.loginSubtitle}>Access Bees & Buzz business management panel.</p>
          </div>

          {errorMsg && <div className={styles.errorMessage}>{errorMsg}</div>}

          <form onSubmit={handleSubmit} className={styles.loginForm}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>EMAIL ADDRESS</label>
              <input
                type="email"
                required
                className={styles.formInput}
                placeholder="Enter admin email address"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>PASSWORD</label>
              <input
                type="password"
                required
                className={styles.formInput}
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              />
            </div>

            <button type="submit" disabled={localLoading} className={styles.loginBtn}>
              {localLoading ? 'AUTHENTICATING...' : 'LOGIN'}
            </button>
          </form>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerContent}>
            <p className={styles.copyright}>
              &copy; {new Date().getFullYear()} BEES &amp; BUZZ UNISEX SALON ACADEMY. ALL RIGHTS RESERVED.
            </p>
            <p className={styles.tagline}>EST. 2025</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
