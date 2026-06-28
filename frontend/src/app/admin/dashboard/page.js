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

  const [timeslotsBarber, setTimeslotsBarber] = useState(null);
  const [timeslotsDate, setTimeslotsDate] = useState('');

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

  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const handleBlockSlot = async (barberId, date, time) => {
    if (services.length === 0) {
      setErrorMsg('No services available to block slot.');
      return;
    }
    setActionLoading(true);
    try {
      const data = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          customerName: 'Blocked (Admin)',
          customerEmail: 'admin@beesbuzz.com',
          customerPhone: 'N/A',
          barberId,
          serviceIds: [services[0]._id],
          date,
          time,
          paymentScreenshot: ''
        })
      });
      if (data.booking) {
        setBookings((prev) => [...prev, data.booking]);
      } else {
        await fetchData();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to block slot.');
    } finally {
      setActionLoading(false);
    }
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
                  onShowTimeslotsClick={(barber) => {
                    setTimeslotsBarber(barber);
                    setTimeslotsDate(new Date().toLocaleDateString('en-CA'));
                  }}
                  styles={styles}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* TIMESLOTS MODAL */}
      {timeslotsBarber && (
        <div className={styles.modalOverlay} onClick={() => setTimeslotsBarber(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={() => setTimeslotsBarber(null)}>
              &times;
            </button>
            <h2 className={styles.modalTitle}>TIMESLOTS: {timeslotsBarber.name.toUpperCase()}</h2>
            
            <div className={styles.dateSelection}>
              <label className={styles.filterLabel}>SELECT DATE</label>
              <input
                type="date"
                className={styles.dateInput}
                value={timeslotsDate}
                onChange={(e) => setTimeslotsDate(e.target.value)}
              />
            </div>

            {timeslotsDate ? (
              <div className={styles.timeslotsList}>
                {(() => {
                  const slots = [];
                  for (let mins = 540; mins <= 1110; mins += 30) {
                    const hh = Math.floor(mins / 60);
                    const mm = mins % 60;
                    const value = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
                    const period = hh >= 12 ? 'PM' : 'AM';
                    const displayHh = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
                    const label = `${String(displayHh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
                    slots.push({ value, label, mins });
                  }

                  return slots.map((slot) => {
                    // Check if this slot overlaps with any active bookings
                    const activeBooking = bookings.find(b => 
                      b.barber?._id === timeslotsBarber._id &&
                      b.date === timeslotsDate &&
                      b.status !== 'Cancelled' &&
                      (slot.mins < (timeToMinutes(b.time) + b.duration) && timeToMinutes(b.time) < slot.mins + 30)
                    );

                    const isBlocked = activeBooking && (
                      activeBooking.customerName === 'Blocked (Admin)' || 
                      activeBooking.customerEmail === 'admin@beesbuzz.com'
                    );

                    return (
                      <div key={slot.value} className={styles.timeslotRow}>
                        <span className={styles.timeslotTime}>{slot.label}</span>
                        {activeBooking ? (
                          <>
                            <span className={`${styles.timeslotStatus} ${isBlocked ? styles.timeslotStatusBlocked : styles.timeslotStatusBooked}`}>
                              {isBlocked ? 'Blocked (Admin)' : `Booked: ${activeBooking.customerName}`}
                            </span>
                            <div className={styles.timeslotActions}>
                              {isBlocked ? (
                                <button
                                  disabled={actionLoading}
                                  onClick={() => handleBookingStateChange(activeBooking._id, { status: 'Cancelled' })}
                                  className={`${styles.timeslotActionBtn} ${styles.unblockBtn}`}
                                >
                                  UNBLOCK
                                </button>
                              ) : (
                                <button
                                  disabled={actionLoading}
                                  onClick={() => handleBookingStateChange(activeBooking._id, { status: 'Cancelled' })}
                                  className={`${styles.timeslotActionBtn} ${styles.cancelBtn}`}
                                >
                                  CANCEL APPOINTMENT
                                </button>
                              )}
                            </div>
                          </>
                        ) : (
                          <>
                            <span className={`${styles.timeslotStatus} ${styles.timeslotStatusFree}`}>Free</span>
                            <div className={styles.timeslotActions}>
                              <button
                                disabled={actionLoading}
                                onClick={() => handleBlockSlot(timeslotsBarber._id, timeslotsDate, slot.value)}
                                className={`${styles.timeslotActionBtn} ${styles.blockBtn}`}
                              >
                                BLOCK SLOT
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Please select a date to view timeslots.</p>
            )}
          </div>
        </div>
      )}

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
