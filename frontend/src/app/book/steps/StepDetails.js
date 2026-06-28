'use client';

import React from 'react';

export default function StepDetails({
  formData,
  setFormData,
  services,
  selectedServiceIds,
  toggleService,
  onNext,
  onBack,
  setErrorMsg,
  styles
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      setErrorMsg('Please fill in all details.');
      return;
    }
    setErrorMsg('');
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.stepContent}>
      <h2 className={styles.sectionHeading}>3. ENTER YOUR DETAILS</h2>
      <div className={styles.formGroup}>
        <label className={styles.formLabel}>FULL NAME</label>
        <input
          type="text"
          required
          className={styles.formInput}
          placeholder="e.g. John Doe"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
        />
      </div>

      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>EMAIL ADDRESS</label>
          <input
            type="email"
            required
            className={styles.formInput}
            placeholder="e.g. john@example.com"
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>PHONE NUMBER</label>
          <input
            type="tel"
            required
            className={styles.formInput}
            placeholder="e.g. +1 555-0199"
            value={formData.phone}
            onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
          />
        </div>
      </div>

      <h2 className={styles.sectionHeading} style={{ marginTop: '2.5rem' }}>
        4. MODIFY / REVIEW SERVICES
      </h2>
      <div className={styles.servicesListCompact}>
        {services.map((service) => {
          const isSelected = selectedServiceIds.includes(service._id);
          return (
            <div
              key={service._id}
              className={`${styles.serviceItemCompact} ${isSelected ? styles.selectedCompact : ''}`}
              onClick={() => toggleService(service._id)}
            >
              <div className={styles.compactCheckbox}>
                {isSelected && (
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                )}
              </div>
              <span className={styles.compactName}>{service.name}</span>
              <span className={styles.compactPrice}>${service.price}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.actionsRow}>
        <button type="button" onClick={onBack} className={styles.backBtn}>
          BACK
        </button>
        <button type="submit" className={styles.continueBtn}>
          CONTINUE
        </button>
      </div>
    </form>
  );
}
