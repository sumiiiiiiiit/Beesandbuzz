'use client';

import React, { useEffect, useState } from 'react';
import styles from './Services.module.css';
import { API_BASE } from '../lib/api';

const DEFAULT_SERVICES = [
  {
    _id: '1',
    name: 'Precision Haircut & Styling',
    price: 45,
    duration: 45,
    description: 'Tailored clipper cuts, executive fades, and modern texturizing for every hair type. The best haircut in Itahari includes a full consultation, premium wash, blow-dry styling, and a signature relaxing neck massage.'
  },
  {
    _id: '2',
    name: 'Hair Perm & Texture',
    price: 85,
    duration: 90,
    description: 'Transform your look with a professional hair perm at Sunsari’s top unisex salon. We use gentle, damage-repairing formulas to add volume and movement, customized to complement your face shape and lifestyle.'
  },
  {
    _id: '3',
    name: 'Custom Hair Coloring',
    price: 75,
    duration: 60,
    description: 'From soft grey blending and balayage to vibrant high-contrast creative tones — professional hair coloring in Sunsari using premium products that protect hair health while delivering rich, lasting color.'
  },
  {
    _id: '4',
    name: 'Beard Grooming & Shave',
    price: 30,
    duration: 30,
    description: 'Razor-sharp beard sculpting, hot-towel straight shaves, and premium conditioning oil treatment for the modern gentleman. Visit the best barbershop in Itahari for a classic grooming experience.'
  },
  {
    _id: '5',
    name: 'Rejuvenating Facial',
    price: 40,
    duration: 60,
    description: 'Deep pore cleansing, steam therapy, gentle exfoliation, and a relaxing face massage tailored to your skin type. Our facials in Sunsari restore natural glow and soothe tired skin — for men and women alike.'
  },
  {
    _id: '6',
    name: 'Bridal & Event Makeup',
    price: 120,
    duration: 90,
    description: 'Look breathtaking on your special day with our custom bridal makeup in Itahari. From traditional Nepali bridal looks to contemporary HD makeup, we use long-lasting photo-friendly products to keep you radiant all day.'
  }
];

export default function Services({ onBookOpen }) {
  const [services, setServices] = useState(DEFAULT_SERVICES);

  useEffect(() => {
    fetch(`${API_BASE}/api/services`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setServices(data);
        }
      })
      .catch(() => {
        // Backend unavailable — silently fall back to static defaults
      });
  }, []);

  return (
    <section id="services" className={styles.section}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <span className={styles.preTitle}>OUR MENU</span>
          <h2 className={styles.title}>SERVICES & PRICING</h2>
        </div>

        <div className={styles.list}>
          {services.map((service) => (
            <div key={service._id} className={styles.item}>
              <div className={styles.itemMain}>
                <div className={styles.itemHeader}>
                  <h3 className={styles.itemName}>{service.name}</h3>
                  <span className={styles.itemPrice}>${service.price}</span>
                </div>
                <p className={styles.itemDesc}>{service.description}</p>
                <div className={styles.itemFooter}>
                  <span className={styles.itemDuration}>
                    DURATION: {service.duration} MIN
                  </span>
                  <button onClick={() => onBookOpen(service._id)} className={styles.bookBtn}>
                    BOOK
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Why Choose Us */}
        <div className={styles.whySection}>
          <div className={styles.sectionHeader} style={{ marginTop: '4rem' }}>
            <span className={styles.preTitle}>OUR PROMISE</span>
            <h2 className={styles.title}>WHY CHOOSE BEES &amp; BUZZ</h2>
          </div>
          <div className={styles.whyGrid}>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h3>Certified Stylists &amp; Trainers</h3>
              <p>Our barbers and beauty specialists are industry-certified professionals with years of hands-on experience — serving Itahari, Sunsari and beyond.</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9,22 9,12 15,12 15,22"/>
                </svg>
              </div>
              <h3>Modern &amp; Hygienic Studio</h3>
              <p>State-of-the-art styling tools, top-tier professional products, and strict sanitation standards — every client deserves a safe, premium environment.</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M8 12l2 2 4-4"/>
                </svg>
              </div>
              <h3>Unisex Under One Roof</h3>
              <p>A welcoming space for men, women, and children. From masculine grooming to bridal makeup — Koshi Province’s most complete beauty destination.</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <h3>Local Pride, Global Standards</h3>
              <p>Affordable, premium-quality services tailored to the Sunsari community — built on trust, crafted with passion, and rooted in Itahari.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
