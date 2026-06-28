'use client';

import React from 'react';
import styles from './Hero.module.css';

export default function Hero({ onBookOpen }) {
  return (
    <section className={styles.hero}>
      {/* Editorial dark placeholder background representing the design */}
      <div className={styles.heroBg}>
        <div className={styles.bgOverlay} />
        {/* Styled Barber Silhouette Silhouette/Placeholder Graphic */}
        <div className={styles.barberSilhouette}>
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="35" r="18" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
            <path d="M25 85 C25 60, 75 60, 75 85" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
          </svg>
        </div>
      </div>

      <div className={styles.content}>
        <span className={styles.subtitle}>ITAHARI’S PREMIER UNISEX SALON &amp; ACADEMY</span>
        <h1 className={styles.title}>
          THE ART <br />
          <span className={styles.titleItalic}>OF STYLE</span>
        </h1>
        <p className={styles.description}>
          Welcome to Bees &amp; Buzz — Itahari’s trusted destination for precision
          haircuts, expert beard grooming, advanced hair coloring, rejuvenating
          facials, and professional certified salon courses. Where local warmth
          meets international styling standards.
        </p>
        <div className={styles.actions}>
          <button onClick={onBookOpen} className={styles.primaryBtn}>
            BOOK APPOINTMENT
          </button>
          <a href="#portfolio" className={styles.secondaryBtn}>
            VIEW GALLERY
          </a>
        </div>
      </div>
    </section>
  );
}
