'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import BookingsPanel from '../panels/BookingsPanel';
import BarbersPanel from '../panels/BarbersPanel';
import { useAdminAuth } from '../../../lib/useAdminAuth';
import { apiFetch } from '../../../lib/api';
import styles from '../page.module.css';

export default function AdminDashboard() {
  const router = useRouter();
  const { authorized, loading: authLoading, logout } = useAdminAuth();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Protect route
  useEffect(() => {
    if (!authLoading && !authorized) {
      router.push('/admin');
    }
  }, [authLoading, authorized, router]);

  // Fetch dashboard data
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [bookingsData, barbersData, servicesData] = await Promise.all([
        apiFetch('/api/bookings'),
        apiFetch('/api/barbers'),
        apiFetch('/api/services')
      ]);

      setBookings(bookingsData);
      setBarbers(barbersData);
      setServices(servicesData);
    } catch (err) {
      setErrorMsg(err.message || 'Could not load data from backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authorized) {
      fetchData();
    }
  }, [authorized]);

  const handleBarberStatusChange = async (barberId, newStatus) => {
    try {
      await apiFetch(`/api/barbers/${barberId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      setBarbers((prev) =>
        prev.map((b) => (b._id === barberId ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update barber status.');
    }
  };

  const handleBookingStateChange = async (bookingId, payload) => {
    setActionLoading(true);
    try {
      const data = await apiFetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      // Update local state
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? data.booking : b))
      );
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update booking status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Helper when reschedule modal updates a booking
  const handleBookingUpdate = (updatedBooking) => {
    setBookings((prev) =>
      prev.map((b) => (b._id === updatedBooking._id ? updatedBooking : b))
    );
  };

  if (authLoading || !authorized) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingSpinner}>Authenticating admin...</div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <Navbar onBookOpen={() => router.push('/book')} />

      <main className={styles.adminMain}>
        <div className="container">
          {/* Top Panel Actions */}
          <div className={styles.dashboardHeader}>
            <div>
              <h1 className={styles.dashboardTitle}>BUSINESS DASHBOARD</h1>
              <p className={styles.dashboardSubtitle}>
                Manage barbers availability, verify payments, and adjust schedules.
              </p>
            </div>
            <button onClick={logout} className={styles.logoutBtn}>
              LOGOUT
            </button>
          </div>

          {/* Section Selector */}
          <div className={styles.tabBar}>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`${styles.tabBtn} ${activeTab === 'bookings' ? styles.activeTab : ''}`}
            >
              BOOKINGS ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab('barbers')}
              className={`${styles.tabBtn} ${activeTab === 'barbers' ? styles.activeTab : ''}`}
            >
              BARBERS ({barbers.length})
            </button>
          </div>

          {errorMsg && <div className={styles.errorMessage}>{errorMsg}</div>}

          {loading ? (
            <div className={styles.loadingSpinner}>Loading database tables...</div>
          ) : (
            <>
              {activeTab === 'bookings' && (
                <BookingsPanel
                  bookings={bookings}
                  barbers={barbers}
                  actionLoading={actionLoading}
                  handleBookingStateChange={handleBookingStateChange}
                  onBookingUpdate={handleBookingUpdate}
                  styles={styles}
                />
              )}

              {activeTab === 'barbers' && (
                <BarbersPanel
                  barbers={barbers}
                  handleBarberStatusChange={handleBarberStatusChange}
                  onViewBookingsClick={(barberId) => {
                    // Switch to bookings tab and let BookingsPanel filter handle it
                    // Actually, we can pre-select the barber filter by passing down a search context or filter states,
                    // but simple tab toggle is standard.
                    setActiveTab('bookings');
                  }}
                  styles={styles}
                />
              )}
            </>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerContent}>
            <p className={styles.copyright}>
              &copy; {new Date().getFullYear()} BEES &amp; BUZZ UNISEX SALON ACADEMY. ALL RIGHTS
              RESERVED.
            </p>
            <p className={styles.tagline}>EST. 2025</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
