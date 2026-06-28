'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import styles from './page.module.css';

export default function Gallery() {
  const router = useRouter();

  const placeholders = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    title: `Style Cut #${i + 1}`,
    category: i % 2 === 0 ? 'CLASSIC FADE' : 'MODERN STYLE'
  }));

  return (
    <div className={styles.appContainer}>
      <Navbar onBookOpen={() => router.push('/book')} />

      <main className={styles.main}>
        <div className="container">
          <header className={styles.header}>
            <span className={styles.preTitle}>OUR WORK</span>
            <h1 className={styles.title}>THE GALLERY</h1>
            <p className={styles.description}>
              A curated collection of precision haircuts, hair perms, beard detailing, and custom styling. Experience our artistry.
            </p>
          </header>

          <div className={styles.grid}>
            {placeholders.map((photo) => (
              <div key={photo.id} className={styles.card}>
                <div className={styles.imagePlaceholder}>
                  <div className={styles.overlay}>
                    <span className={styles.photoCategory}>{photo.category}</span>
                    <h3 className={styles.photoTitle}>{photo.title}</h3>
                  </div>
                  <div className={styles.placeholderIconContainer}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={styles.placeholderIcon}>
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                    <span className={styles.placeholderText}>PHOTO PLACEHOLDER</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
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
