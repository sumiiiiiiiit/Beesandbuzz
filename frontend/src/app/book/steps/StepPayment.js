'use client';

import React from 'react';
import { TIME_SLOTS } from './StepDateTime';

export default function StepPayment({
  totalPrice,
  selectedBarber,
  selectedServices,
  selectedDate,
  selectedTimeSlot,
  totalDuration,
  screenshotBase64,
  handleScreenshotChange,
  handleConfirmBooking,
  loading,
  onBack,
  styles
}) {
  const getDisplayTime = (slotValue) => {
    return TIME_SLOTS.find((t) => t.value === slotValue)?.label || slotValue;
  };

  const getEndTimeLabel = () => {
    const slot = TIME_SLOTS.find((t) => t.value === selectedTimeSlot);
    const startMins = slot ? slot.mins : 0;
    const endMins = startMins + totalDuration;
    const endSlot = TIME_SLOTS.find((t) => t.mins === endMins);

    if (endSlot) return endSlot.label;

    // Fallback format manually
    const hh = Math.floor(endMins / 60);
    const mm = endMins % 60;
    const period = hh >= 12 ? 'PM' : 'AM';
    const displayHh = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
    return `${String(displayHh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
  };

  return (
    <div className={styles.stepContent}>
      <h2 className={styles.sectionHeading}>7. SCAN & PAY WITH QR</h2>
      <p className={styles.paymentInfoText}>
        Please scan the QR code below using your bank/payment app to transfer the booking total of{' '}
        <strong>${totalPrice}</strong>. Once done, upload the transaction receipt screenshot below.
      </p>

      <div className={styles.paymentContainer}>
        <div className={styles.qrCodePlaceholder}>
          <div className={styles.qrIconContainer}>
            <svg
              width="150"
              height="150"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="2" width="6" height="6"></rect>
              <rect x="16" y="2" width="6" height="6"></rect>
              <rect x="2" y="16" width="6" height="6"></rect>
              <path d="M9 2h6v2H9zM2 9v6h2V9zM15 9h5v2h-5zM9 15h6v5H9zM20 15v5h-2v-5zM2 20h2v2H2zM20 20h2v2h-2z"></path>
            </svg>
            <span className={styles.qrLabel}>SCAN TO PAY</span>
          </div>
        </div>

        <div className={styles.paymentForm}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>UPLOAD RECEIPT SCREENSHOT</label>
            <input
              type="file"
              accept="image/*"
              required
              className={styles.formInput}
              onChange={handleScreenshotChange}
            />
          </div>
          {screenshotBase64 && (
            <div className={styles.screenshotPreviewContainer}>
              <p className={styles.previewLabel}>Screenshot Preview:</p>
              <img
                src={screenshotBase64}
                alt="Payment Receipt Preview"
                className={styles.screenshotPreview}
              />
            </div>
          )}
        </div>
      </div>

      <div className={styles.bookingOverviewCard} style={{ marginTop: '2.5rem' }}>
        <h3>Appointment Details</h3>
        <div className={styles.summaryDetailRow}>
          <span>Barber Assigned:</span>
          <strong>{selectedBarber?.name}</strong>
        </div>
        <div className={styles.summaryDetailRow}>
          <span>Services:</span>
          <strong>{selectedServices.map((s) => s.name).join(', ')}</strong>
        </div>
        <div className={styles.summaryDetailRow}>
          <span>Start Time:</span>
          <strong>
            {selectedDate} @ {getDisplayTime(selectedTimeSlot)}
          </strong>
        </div>
        <div className={styles.summaryDetailRow}>
          <span>Estimated End Time:</span>
          <strong className={styles.highlightText}>
            {selectedDate} @ {getEndTimeLabel()}
          </strong>
        </div>
        <div className={styles.summaryDetailRow}>
          <span>Pre-payment Amount:</span>
          <strong>${totalPrice}</strong>
        </div>
      </div>

      <div className={styles.actionsRow} style={{ marginTop: '2rem' }}>
        <button type="button" onClick={onBack} className={styles.backBtn}>
          BACK
        </button>
        <button
          onClick={handleConfirmBooking}
          disabled={loading || !screenshotBase64}
          className={styles.confirmBtn}
        >
          {loading ? 'BOOKING IN PROGRESS...' : 'CONFIRM APPOINTMENT'}
        </button>
      </div>
    </div>
  );
}
