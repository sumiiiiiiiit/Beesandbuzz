'use client';

import React from 'react';
import styles from './Info.module.css';

export default function Info() {
  return (
    <section id="about" className={styles.section}>
      <div className="container">
        <div className={styles.layout}>
          {/* Big Mirror & Chair Image Placeholder */}
          <div className={styles.imageCol}>
            <div className={styles.chairPlaceholder}>
              <div className={styles.mirrorRing}>
                <div className={styles.logoContainer}>
                  <img
                    src="/logo.png"
                    alt="Bees & Buzz Logo"
                    className={styles.logoImg}
                  />
                </div>
              </div>
              <span className={styles.chairPlaceholderText}>BEES &amp; BUZZ</span>
            </div>
          </div>

          {/* Details Column */}
          <div className={styles.detailsCol}>
            <div className={styles.card}>
              {/* Hours */}
              <div className={styles.group}>
                <h3 className={styles.groupTitle}>SHOP INFO</h3>
                <div className={styles.row}>
                  <span>Mon - Sat</span>
                  <span>10am - 8pm</span>
                </div>
                <div className={styles.row}>
                  <span>Sun</span>
                  <span className={styles.muted}>Closed</span>
                </div>
              </div>

              {/* Location */}
              <div className={styles.group}>
                <h3 className={styles.groupTitle}>LOCATION</h3>
                <a
                  href="https://www.google.com/maps/place/BEES+AND+BUZZ+UNISEX+SALON+ACADEMY/@26.6675972,87.268325,16.21z/data=!4m6!3m5!1s0x39ef6d0073e6a75d:0xc81f47a1defc13cd!8m2!3d26.6676091!4d87.2731315!16s%2Fg%2F11w_dm76j2?entry=ttu&g_ep=EgoyMDI2MDYyNC4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.addressLink}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.pinIcon}>
                    <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span>Bees &amp; Buzz Unisex Salon Academy — View on Google Maps</span>
                </a>

                {/* Embedded Google Maps */}
                <div className={styles.mapEmbed}>
                  <iframe
                    src="https://maps.google.com/maps?q=BEES+AND+BUZZ+UNISEX+SALON+ACADEMY&z=16&output=embed"
                    width="100%"
                    height="200"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Bees & Buzz Unisex Salon Location"
                    aria-label="Google Maps showing Bees & Buzz Unisex Salon location"
                  />
                </div>
              </div>

              {/* Connect */}
              <div className={styles.group}>
                <h3 className={styles.groupTitle}>CONNECT</h3>
                <div className={styles.socials}>
                  <a
                    href="https://www.instagram.com/bees_and_buzz_unisex_salon_?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialLink}
                    aria-label="Follow us on Instagram"
                  >
                    {/* Instagram Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                    <span>Instagram</span>
                  </a>
                  <a
                    href="#"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialLink}
                    aria-label="Follow us on TikTok"
                  >
                    {/* TikTok Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.32 6.32 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/>
                    </svg>
                    <span>TikTok</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
