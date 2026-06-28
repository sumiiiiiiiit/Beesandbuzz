'use client';

import React, { useState, useEffect } from 'react';
import { API_BASE, apiFetch } from '../../../lib/api';

const TIME_SLOTS = [
  { value: '09:00', label: '09:00 AM', mins: 540 },
  { value: '09:30', label: '09:30 AM', mins: 570 },
  { value: '10:00', label: '10:00 AM', mins: 600 },
  { value: '10:30', label: '10:30 AM', mins: 630 },
  { value: '11:00', label: '11:00 AM', mins: 660 },
  { value: '11:30', label: '11:30 AM', mins: 690 },
  { value: '12:00', label: '12:00 PM', mins: 720 },
  { value: '12:30', label: '12:30 PM', mins: 750 },
  { value: '13:00', label: '01:00 PM', mins: 780 },
  { value: '13:30', label: '01:30 PM', mins: 810 },
  { value: '14:00', label: '02:00 PM', mins: 840 },
  { value: '14:30', label: '02:30 PM', mins: 870 },
  { value: '15:00', label: '03:00 PM', mins: 900 },
  { value: '15:30', label: '03:30 PM', mins: 930 },
  { value: '16:00', label: '04:00 PM', mins: 960 },
  { value: '16:30', label: '04:30 PM', mins: 990 },
  { value: '17:00', label: '05:00 PM', mins: 1020 },
  { value: '17:30', label: '05:30 PM', mins: 1050 },
  { value: '18:00', label: '06:00 PM', mins: 1080 },
  { value: '18:30', label: '06:30 PM', mins: 1110 }
];

function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

export default function RescheduleModal({
  selectedBooking,
  barbers,
  actionLoading,
  onRescheduleSuccess,
  styles
}) {
  const [rescheduleBarber, setRescheduleBarber] = useState(selectedBooking.barber?._id || '');
  const [rescheduleDate, setRescheduleDate] = useState(selectedBooking.date || '');
  const [rescheduleTime, setRescheduleTime] = useState(selectedBooking.time || '');
  const [rescheduleExistingBookings, setRescheduleExistingBookings] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);

  // Fetch busy bookings for rescheduling slot checks
  useEffect(() => {
    if (!rescheduleBarber || !rescheduleDate || !selectedBooking) {
      setRescheduleExistingBookings([]);
      return;
    }

    async function loadConflicts() {
      try {
        const bookings = await apiFetch(`/api/bookings?barberId=${rescheduleBarber}&date=${rescheduleDate}`);
        // Exclude current booking itself from conflicts
        setRescheduleExistingBookings(
          bookings.filter((b) => b._id !== selectedBooking._id && b.status !== 'Cancelled')
        );
      } catch (err) {
        console.error('Error fetching reschedule conflicts', err);
      }
    }
    loadConflicts();
  }, [rescheduleBarber, rescheduleDate, selectedBooking]);

  const getRescheduleSlotStatus = (slot) => {
    const startMins = slot.mins;
    const duration = selectedBooking.duration || 30;
    const endMins = startMins + duration;

    // Closing hours check: 7:00 PM is 1140 minutes
    if (endMins > 1140) return true;

    for (const eb of rescheduleExistingBookings) {
      const bStart = timeToMinutes(eb.time);
      const bEnd = bStart + (eb.duration || 30);
      // Overlap conditions
      if (startMins < bEnd && bStart < endMins) return true;
    }
    return false;
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleBarber || !rescheduleDate || !rescheduleTime) {
      alert('Please fill out all rescheduling fields.');
      return;
    }

    setLocalLoading(true);
    try {
      const data = await apiFetch(`/api/bookings/${selectedBooking._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          barberId: rescheduleBarber,
          date: rescheduleDate,
          time: rescheduleTime
        })
      });
      onRescheduleSuccess(data.booking);
    } catch (err) {
      alert(err.message || 'Rescheduling failed.');
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <form onSubmit={handleRescheduleSubmit} className={styles.rescheduleForm}>
      <h3 className={styles.formSectionTitle}>Reschedule Form</h3>
      <div className={styles.formGroup}>
        <label className={styles.formLabel}>ASSIGN BARBER</label>
        <select
          required
          className={styles.formInput}
          value={rescheduleBarber}
          onChange={(e) => {
            setRescheduleBarber(e.target.value);
            setRescheduleTime('');
          }}
        >
          {barbers.map((barber) => (
            <option key={barber._id} value={barber._id}>
              {barber.name}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel}>ASSIGN DATE</label>
        <input
          type="date"
          required
          className={styles.formInput}
          value={rescheduleDate}
          onChange={(e) => {
            setRescheduleDate(e.target.value);
            setRescheduleTime('');
          }}
        />
      </div>

      {rescheduleDate && (
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>AVAILABLE SLOTS</label>
          <div className={styles.rescheduleSlotsGrid}>
            {TIME_SLOTS.map((slot) => {
              const isBooked = getRescheduleSlotStatus(slot);
              const isSelected = rescheduleTime === slot.value;
              return (
                <button
                  key={slot.value}
                  type="button"
                  disabled={isBooked}
                  className={`${styles.rescheduleSlotBtn} ${
                    isSelected ? styles.selectedRescheduleSlot : ''
                  }`}
                  onClick={() => setRescheduleTime(slot.value)}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={actionLoading || localLoading || !rescheduleTime}
        className={styles.saveRescheduleBtn}
      >
        {actionLoading || localLoading ? 'SAVING...' : 'SAVE APPOINTMENT'}
      </button>
    </form>
  );
}
