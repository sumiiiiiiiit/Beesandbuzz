'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Services from '../components/Services';
import Barbers from '../components/Barbers';
import Info from '../components/Info';
import styles from './page.module.css';

export default function Home() {
  const router = useRouter();

  const handleBookOpen = (serviceId = null) => {
    if (serviceId) {
      router.push(`/book?serviceId=${serviceId}`);
    } else {
      router.push('/book');
    }
  };

  const handleBarberBookOpen = (barberId = null) => {
    if (barberId) {
      router.push(`/book?barberId=${barberId}`);
    } else {
      router.push('/book');
    }
  };

  return (
    <div className={styles.appContainer}>
      <Navbar onBookOpen={() => handleBookOpen(null)} />
      
      <main>
        <Hero onBookOpen={() => handleBookOpen(null)} />
        <Services onBookOpen={handleBookOpen} />
        <Barbers onBookOpen={handleBarberBookOpen} />
        <Info />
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
