'use client';

import React from 'react';

function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Generate time slots from 9:00 AM (540 mins) to 6:30 PM (1110 mins) every 30 minutes
const TIME_SLOTS = [];
for (let mins = 540; mins <= 1110; mins += 30) {
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  const value = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  const period = hh >= 12 ? 'PM' : 'AM';
  const displayHh = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
  const label = `${String(displayHh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;

  TIME_SLOTS.push({ value, label, mins });
}

export default function StepDateTime({
  selectedDate,
  setSelectedDate,
  selectedBarber,
  selectedTimeSlot,
  setSelectedTimeSlot,
  existingBookings,
  totalDuration,
  onNext,
  onBack,
  setErrorMsg,
  styles
}) {
  const getMinDate = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getSlotStatus = (slot) => {
    const startMins = slot.mins;
    const endMins = startMins + totalDuration;

    // 1. Closing time check (7:00 PM is 1140 minutes)
    if (endMins > 1140) {
      return { isBooked: true, reason: 'Exceeds closing time' };
    }

    // 2. Existing booking overlap check
    for (const eb of existingBookings) {
      const bStart = timeToMinutes(eb.time);
      const bEnd = bStart + (eb.duration || 30);

      // Overlap condition: start1 < end2 && start2 < end1
      if (startMins < bEnd && bStart < endMins) {
        return { isBooked: true, reason: 'Booked' };
      }
    }

    return { isBooked: false };
  };

  const handleContinue = () => {
    if (!selectedTimeSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    setErrorMsg('');
    onNext();
  };

  return (
    <div className={styles.stepContent}>
      <h2 className={styles.sectionHeading}>5. SELECT DATE</h2>
      <div className={styles.formGroup}>
        <input
          type="date"
          required
          min={getMinDate()}
          className={styles.formInput}
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setSelectedTimeSlot('');
          }}
        />
      </div>

      {selectedDate && (
        <>
          <h2 className={styles.sectionHeading} style={{ marginTop: '2rem' }}>
            6. AVAILABLE TIME SLOTS (DURATION: {totalDuration} MIN)
          </h2>
          <p className={styles.barberStatusText}>
            Showing times for <strong>{selectedBarber?.name}</strong> on{' '}
            <strong>{selectedDate}</strong>. Shop hours are 9:00 AM - 7:00 PM.
          </p>
          <div className={styles.timeSlotsGrid}>
            {TIME_SLOTS.map((slot) => {
              const status = getSlotStatus(slot);
              const isSelected = selectedTimeSlot === slot.value;
              return (
                <button
                  key={slot.value}
                  disabled={status.isBooked}
                  className={`${styles.timeSlotBtn} ${isSelected ? styles.selectedTimeSlot : ''} ${
                    status.isBooked ? styles.bookedTimeSlot : ''
                  }`}
                  onClick={() => setSelectedTimeSlot(slot.value)}
                >
                  {slot.label}
                  {status.isBooked && <span className={styles.bookedLabel}>{status.reason}</span>}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className={styles.actionsRow} style={{ marginTop: '2rem' }}>
        <button type="button" onClick={onBack} className={styles.backBtn}>
          BACK
        </button>
        <button
          onClick={handleContinue}
          disabled={!selectedDate || !selectedTimeSlot}
          className={styles.continueBtn}
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
}
export { TIME_SLOTS };
