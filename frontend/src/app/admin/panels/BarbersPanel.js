'use client';

import React from 'react';

export default function BarbersPanel({
  barbers,
  handleBarberStatusChange,
  onViewBookingsClick,
  onShowTimeslotsClick,
  styles
}) {
  return (
    <div className={styles.sectionCard}>
      <div className={styles.barbersListGrid}>
        {barbers.map((barber) => (
          <div key={barber._id} className={styles.adminBarberCard}>
            <div className={styles.barberAvatarPlaceholder}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <h3 className={styles.barberName}>{barber.name}</h3>
            <p className={styles.barberSpecialty}>{barber.specialty}</p>
            
            <div className={styles.statusDropdownContainer}>
              <label className={styles.dropdownLabel}>AVAILABILITY</label>
              <select
                value={barber.status || 'Present'}
                className={`${styles.barberStatusSelect} ${styles['barberStatus' + (barber.status || 'Present')]}`}
                onChange={(e) => handleBarberStatusChange(barber._id, e.target.value)}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            <div className={styles.barberActions}>
              {barber.status === 'Present' && (
                <button
                  onClick={() => onShowTimeslotsClick(barber)}
                  className={styles.showTimeslotBtn}
                  style={{ marginBottom: '8px' }}
                >
                  SHOW TIMESLOT
                </button>
              )}
              <button
                onClick={() => onViewBookingsClick(barber._id)}
                className={styles.filterBookingsBtn}
              >
                VIEW BOOKINGS
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
