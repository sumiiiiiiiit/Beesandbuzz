'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './Navbar.module.css';

export default function Navbar({ onBookOpen }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.navbarContainer}>
          {/* Hamburger menu button */}
          <button className={styles.menuBtn} onClick={toggleDrawer} aria-label="Toggle navigation menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>

          {/* Logo */}
          <Link href="/" className={styles.logo}>
            <Image
              src="/logo.png"
              alt="Bees & Buzz Unisex Salon Academy"
              width={44}
              height={44}
              className={styles.logoImg}
              priority
            />
            <span className={styles.logoText}>BEES &amp; BUZZ</span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className={styles.desktopNav}>
            <Link href="/" className={styles.navLink}>HOME</Link>
            <Link href="/gallery" className={styles.navLink}>GALLERY</Link>
            <Link href="/#services" className={styles.navLink}>SERVICES</Link>
            <Link href="/#barbers" className={styles.navLink}>BARBERS</Link>
            <Link href="/#about" className={styles.navLink}>ABOUT US</Link>
          </nav>

          {/* Right side items */}
          <div className={styles.rightActions}>
            <button onClick={onBookOpen} className={styles.desktopBookBtn}>
              BOOK NOW
            </button>
            <button className={styles.cartBtn} aria-label="Shopping bag">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div className={`${styles.drawerOverlay} ${isOpen ? styles.drawerOpen : ''}`} onClick={toggleDrawer}>
        <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
          <div className={styles.drawerHeader}>
            <div className={styles.drawerBrandRow}>
              <Image src="/logo.png" alt="Bees & Buzz" width={36} height={36} className={styles.drawerLogo} />
              <span className={styles.drawerBrand}>BEES &amp; BUZZ</span>
            </div>
            <button className={styles.closeDrawerBtn} onClick={toggleDrawer} aria-label="Close menu">
              &times;
            </button>
          </div>

          <nav className={styles.drawerNav}>
            <Link href="/" className={styles.drawerLink} onClick={toggleDrawer}>
              <span className={styles.icon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </span>
              HOME
            </Link>
            <Link href="/gallery" className={styles.drawerLink} onClick={toggleDrawer}>
              <span className={styles.icon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </span>
              GALLERY
            </Link>
            <Link href="/#services" className={styles.drawerLink} onClick={toggleDrawer}>
              <span className={styles.icon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="6" cy="6" r="3"></circle>
                  <circle cx="6" cy="18" r="3"></circle>
                  <line x1="20" y1="4" x2="8.12" y2="15.88"></line>
                  <line x1="14.47" y1="14.48" x2="20" y2="20"></line>
                  <line x1="8.12" y1="8.12" x2="12" y2="12"></line>
                </svg>
              </span>
              SERVICES
            </Link>
            <Link href="/#barbers" className={styles.drawerLink} onClick={toggleDrawer}>
              <span className={styles.icon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              BARBERS
            </Link>
            <Link href="/#about" className={styles.drawerLink} onClick={toggleDrawer}>
              <span className={styles.icon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
              </span>
              ABOUT US
            </Link>
          </nav>

          <button onClick={() => { toggleDrawer(); onBookOpen(); }} className={styles.drawerBookBtn}>
            <span className={styles.icon}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </span>
            BOOK NOW
          </button>
        </div>
      </div>
    </>
  );
}
