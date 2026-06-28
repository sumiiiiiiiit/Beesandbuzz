'use client';

import React from 'react';

export default function StepBarberService({
  barbers,
  services,
  selectedBarberId,
  setSelectedBarberId,
  selectedServiceIds,
  toggleService,
  totalPrice,
  totalDuration,
  onNext,
  styles
}) {
  return (
    <div className={styles.stepContent}>
      <h2 className={styles.sectionHeading}>1. SELECT BARBER</h2>
      <div className={styles.barbersGrid}>
        {barbers.map((barber) => {
          const isLeave = barber.status === 'On Leave';
          const isBusy = barber.status === 'Busy';
          return (
            <div
              key={barber._id}
              className={`${styles.barberCard} ${
                selectedBarberId === barber._id ? styles.selectedBarber : ''
              } ${isLeave ? styles.barberOnLeave : ''}`}
              onClick={() => !isLeave && setSelectedBarberId(barber._id)}
            >
              <div className={styles.barberAvatarPlaceholder}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <div className={styles.barberInfo}>
                <h3 className={styles.barberName}>{barber.name}</h3>
                <span className={styles.barberSpecialty}>
                  {isLeave ? 'ON LEAVE' : isBusy ? 'BUSY' : barber.specialty}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className={styles.sectionHeading} style={{ marginTop: '2.5rem' }}>
        2. SELECT SERVICES
      </h2>
      <div className={styles.servicesList}>
        {services.map((service) => (
          <div
            key={service._id}
            className={`${styles.serviceItem} ${
              selectedServiceIds.includes(service._id) ? styles.selectedService : ''
            }`}
            onClick={() => toggleService(service._id)}
          >
            <div className={styles.serviceCheckbox}>
              {selectedServiceIds.includes(service._id) && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              )}
            </div>
            <div className={styles.serviceDetails}>
              <div className={styles.serviceHeader}>
                <h3 className={styles.serviceName}>{service.name}</h3>
                <span className={styles.servicePrice}>${service.price}</span>
              </div>
              <p className={styles.serviceDesc}>{service.description}</p>
              <span className={styles.serviceDuration}>DURATION: {service.duration} MIN</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footerSummary}>
        <div className={styles.summaryStats}>
          <span>{selectedServiceIds.length} Service(s) Selected</span>
          <span className={styles.summaryTotal}>
            Total: ${totalPrice} ({totalDuration} min)
          </span>
        </div>
        <button onClick={onNext} className={styles.continueBtn}>
          CONTINUE
        </button>
      </div>
    </div>
  );
}
