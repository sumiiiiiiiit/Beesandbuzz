'use client';

import React, { useEffect, useState } from 'react';
import styles from './Barbers.module.css';
import { API_BASE } from '../lib/api';

const DEFAULT_BARBERS = [
  {
    _id: '1',
    name: 'Marcus',
    specialty: 'EXECUTIVE FADES',
    imageUrl: ''
  },
  {
    _id: '2',
    name: 'Julian',
    specialty: 'TRADITIONAL SHAVES',
    imageUrl: ''
  },
  {
    _id: '3',
    name: 'Adrian',
    specialty: 'HAIR DUCTOR',
    imageUrl: ''
  },
  {
    _id: '4',
    name: 'Silas',
    specialty: 'MODERN TEXTURES',
    imageUrl: ''
  }
];

export default function Barbers({ onBookOpen }) {
  const [barbers, setBarbers] = useState(DEFAULT_BARBERS);

  useEffect(() => {
    fetch(`${API_BASE}/api/barbers`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setBarbers(data);
        }
      })
      .catch(() => {
        // Backend unavailable — silently fall back to static defaults
      });
  }, []);

  return (
    <section id="barbers" className={styles.section}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span className={styles.preTitle}>OUR TEAM</span>
          <h2 className={styles.title}>MASTER BARBERS</h2>
        </div>

        <div className={styles.grid}>
          {barbers.map((barber) => (
            <div key={barber._id} className={styles.card}>
              {/* Premium Image Placeholder */}
              <div className={styles.imagePlaceholder}>
                <div className={styles.placeholderLabel}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={styles.placeholderIcon}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>{barber.name}</span>
                </div>
              </div>
              <div className={styles.info}>
                <h3 className={styles.name}>{barber.name}</h3>
                <span className={styles.specialty}>{barber.specialty}</span>
                <button onClick={() => onBookOpen(barber._id)} className={styles.bookBtn}>
                  BOOK NOW
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
