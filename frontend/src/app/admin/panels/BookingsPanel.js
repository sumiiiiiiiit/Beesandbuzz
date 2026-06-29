'use client';

import React, { useState } from 'react';
import RescheduleModal from './RescheduleModal';
import { API_BASE } from '../../../lib/api';

export default function BookingsPanel({
  bookings,
  barbers,
  actionLoading,
  handleBookingStateChange,
  onBookingUpdate, // callback to refresh or set updated booking data in dashboard state
  styles
}) {
  const [filterDate, setFilterDate] = useState('');
  const [filterBarber, setFilterBarber] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Keep selected booking in sync when the bookings array is updated by parent
  React.useEffect(() => {
    if (!selectedBooking) return;
    const updated = bookings.find(b => b._id === selectedBooking._id);
    if (updated) setSelectedBooking(updated);
  }, [bookings]);

  // Apply filters
  const filteredBookings = bookings.filter((b) => {
    const dateMatch = !filterDate || b.date === filterDate;
    const barberMatch = !filterBarber || b.barber?._id === filterBarber;
    const statusMatch = !filterStatus || b.status === filterStatus;
    return dateMatch && barberMatch && statusMatch;
  });

  const handleStateChangeLocal = async (bookingId, payload) => {
    await handleBookingStateChange(bookingId, payload);
    // Parent updates `bookings` array — the useEffect above will sync selectedBooking
  };

  const handleRescheduleSuccess = (updatedBooking) => {
    onBookingUpdate(updatedBooking);
    setSelectedBooking(updatedBooking);
    setIsRescheduling(false);
  };

  return (
    <div className={styles.sectionCard}>
      {/* Filters Bar */}
      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>DATE</label>
          <input
            type="date"
            className={styles.filterInput}
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>BARBER</label>
          <select
            className={styles.filterSelect}
            value={filterBarber}
            onChange={(e) => setFilterBarber(e.target.value)}
          >
            <option value="">All Barbers</option>
            {barbers.map((barber) => (
              <option key={barber._id} value={barber._id}>
                {barber.name}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>STATUS</label>
          <select
            className={styles.filterSelect}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="No-show">No-show</option>
          </select>
        </div>
        <button
          onClick={() => {
            setFilterDate('');
            setFilterBarber('');
            setFilterStatus('');
          }}
          className={styles.clearBtn}
        >
          RESET FILTERS
        </button>
      </div>

      {/* Bookings Table */}
      <div className={styles.tableResponsive}>
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th>CLIENT</th>
              <th>CONTACT</th>
              <th>BARBER</th>
              <th>SERVICES</th>
              <th>DATE &amp; TIME</th>
              <th>PAYMENT PROOF</th>
              <th>STATUS</th>
              <th>PAYMENT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan="9" className={styles.emptyCell}>
                  No bookings found matching filters.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    <strong className={styles.clientName}>{b.customerName}</strong>
                  </td>
                  <td className={styles.contactDetails}>
                    <div>{b.customerPhone}</div>
                    <div className={styles.emailSmall}>{b.customerEmail}</div>
                  </td>
                  <td>{b.barber?.name}</td>
                  <td>
                    <div className={styles.servicesCell}>
                      {b.services?.map((s) => s.name).join(', ') || b.service?.name}
                    </div>
                  </td>
                  <td>
                    <div>{b.date}</div>
                    <span className={styles.timeBadge}>
                      {b.time} - {b.endTime}
                    </span>
                  </td>
                  <td>
                    {b.paymentScreenshot ? (
                      <img
                        src={`${API_BASE}${b.paymentScreenshot}`}
                        alt="Proof"
                        style={{
                          width: '40px',
                          height: '40px',
                          objectFit: 'cover',
                          cursor: 'pointer',
                          border: '1px solid var(--border-color)',
                          borderRadius: '2px'
                        }}
                        onClick={() => window.open(`${API_BASE}${b.paymentScreenshot}`)}
                      />
                    ) : (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No Proof</span>
                    )}
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles['status' + b.status]}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles['payment' + b.paymentStatus]}`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => {
                        setSelectedBooking(b);
                        setIsRescheduling(false);
                      }}
                      className={styles.viewDetailsBtn}
                    >
                      VIEW DETAILS
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* DETAIL MODAL */}
      {selectedBooking && (
        <div className={styles.modalOverlay} onClick={() => setSelectedBooking(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={() => setSelectedBooking(null)}>
              &times;
            </button>

            <h2 className={styles.modalTitle}>APPOINTMENT DETAILS</h2>

            <div className={styles.modalLayout}>
              {/* Info details */}
              <div className={styles.modalInfoPanel}>
                <div className={styles.infoBlock}>
                  <span className={styles.infoLabel}>CLIENT</span>
                  <strong>{selectedBooking.customerName}</strong>
                  <div className={styles.subInfoText}>{selectedBooking.customerPhone}</div>
                  <div className={styles.subInfoText}>{selectedBooking.customerEmail}</div>
                </div>

                <div className={styles.infoBlock}>
                  <span className={styles.infoLabel}>BARBER</span>
                  <strong>{selectedBooking.barber?.name}</strong>
                </div>

                <div className={styles.infoBlock}>
                  <span className={styles.infoLabel}>SERVICES</span>
                  <strong>
                    {selectedBooking.services?.map((s) => s.name).join(', ') ||
                      selectedBooking.service?.name}
                  </strong>
                </div>

                <div className={styles.infoBlock}>
                  <span className={styles.infoLabel}>SCHEDULE</span>
                  <strong>
                    {selectedBooking.date} @ {selectedBooking.time} - {selectedBooking.endTime}
                  </strong>
                  <div className={styles.subInfoText}>Duration: {selectedBooking.duration} mins</div>
                </div>

                <div className={styles.infoBlock}>
                  <span className={styles.infoLabel}>STATUSES</span>
                  <div className={styles.badgeRow}>
                    <span>
                      Booking:{' '}
                      <span className={`${styles.statusBadge} ${styles['status' + selectedBooking.status]}`}>
                        {selectedBooking.status}
                      </span>
                    </span>
                    <span>
                      Payment:{' '}
                      <span
                        className={`${styles.statusBadge} ${styles['payment' + selectedBooking.paymentStatus]}`}
                      >
                        {selectedBooking.paymentStatus}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Booking Status Controls */}
                <div className={styles.statusButtonsGroup}>
                  <span className={styles.infoLabel} style={{ display: 'block', marginBottom: '8px' }}>
                    UPDATE APPOINTMENT STATUS
                  </span>
                  <div className={styles.btnGrid}>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStateChangeLocal(selectedBooking._id, { status: 'Confirmed' })}
                      className={styles.confirmStatusBtn}
                    >
                      CONFIRM
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStateChangeLocal(selectedBooking._id, { status: 'Completed' })}
                      className={styles.completeStatusBtn}
                    >
                      COMPLETE
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStateChangeLocal(selectedBooking._id, { status: 'Cancelled' })}
                      className={styles.cancelStatusBtn}
                    >
                      CANCEL
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleStateChangeLocal(selectedBooking._id, { status: 'No-show' })}
                      className={styles.noshowStatusBtn}
                    >
                      NO-SHOW
                    </button>
                  </div>
                </div>

                {/* Reschedule Toggle */}
                <button
                  onClick={() => setIsRescheduling(!isRescheduling)}
                  className={styles.rescheduleToggleBtn}
                >
                  {isRescheduling ? 'CLOSE RESCHEDULING' : 'RESCHEDULE APPOINTMENT'}
                </button>

                {/* Reschedule Form */}
                {isRescheduling && (
                  <RescheduleModal
                    selectedBooking={selectedBooking}
                    barbers={barbers}
                    actionLoading={actionLoading}
                    onRescheduleSuccess={handleRescheduleSuccess}
                    styles={styles}
                  />
                )}
              </div>

              {/* Screenshot Verification */}
              <div className={styles.modalPaymentPanel}>
                <span className={styles.infoLabel}>PAYMENT PROOF SCREENSHOT</span>

                {selectedBooking.paymentScreenshot ? (
                  <div className={styles.screenshotViewer}>
                    <img
                      src={`${API_BASE}${selectedBooking.paymentScreenshot}`}
                      alt="Receipt proof"
                      className={styles.screenshotImg}
                      onClick={() => window.open(`${API_BASE}${selectedBooking.paymentScreenshot}`)}
                    />
                    <p className={styles.helperText}>Click screenshot to view in full resolution.</p>

                    <div className={styles.verifyActionRow}>
                      <button
                        disabled={actionLoading}
                        onClick={() =>
                          handleStateChangeLocal(selectedBooking._id, { paymentStatus: 'Verified' })
                        }
                        className={styles.verifyBtn}
                      >
                        VERIFY RECEIPT
                      </button>
                      <button
                        disabled={actionLoading}
                        onClick={() =>
                          handleStateChangeLocal(selectedBooking._id, { paymentStatus: 'Rejected' })
                        }
                        className={styles.rejectBtn}
                      >
                        REJECT RECEIPT
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.noScreenshot}>
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                    <span>No payment receipt screenshot uploaded for this booking.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
