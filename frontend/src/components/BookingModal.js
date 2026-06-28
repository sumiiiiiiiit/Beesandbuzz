'use client';

import React, { useState, useEffect } from 'react';
import styles from './BookingModal.module.css';
import { API_BASE } from '../lib/api';

export default function BookingModal({ isOpen, onClose, selectedServiceId }) {
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    serviceId: '',
    barberId: '',
    date: '',
    time: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!isOpen) return;

    // Fetch services and barbers
    const fetchData = async () => {
      try {
        const [servicesRes, barbersRes] = await Promise.all([
          fetch(`${API_BASE}/api/services`),
          fetch(`${API_BASE}/api/barbers`)
        ]);
        const servicesData = await servicesRes.json();
        const barbersData = await barbersRes.json();

        setServices(servicesData);
        setBarbers(barbersData);

        // Pre-select service if passed
        setFormData(prev => ({
          ...prev,
          serviceId: selectedServiceId || (servicesData[0]?._id || ''),
          barberId: barbersData[0]?._id || ''
        }));
      } catch (err) {
        setStatus({ type: 'error', message: 'Could not load services. Please try again.' });
      }
    };

    fetchData();
  }, [isOpen, selectedServiceId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (response.ok) {
        setStatus({ type: 'success', message: 'Appointment booked successfully! See you soon.' });
        setFormData({
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          serviceId: services[0]?._id || '',
          barberId: barbers[0]?._id || '',
          date: '',
          time: ''
        });
        setTimeout(() => {
          onClose();
          setStatus({ type: '', message: '' });
        }, 2000);
      } else {
        setStatus({ type: 'error', message: data.message || 'Something went wrong.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Could not connect to booking server.' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">&times;</button>
        <h2 className={styles.title}>BOOK APPOINTMENT</h2>
        <p className={styles.subtitle}>Select your preferred service, barber, and schedule.</p>

        {status.message && (
          <div className={`${styles.alert} ${styles[status.type]}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Full Name</label>
            <input
              type="text"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="e.g. John Doe"
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Email Address</label>
              <input
                type="email"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
                required
                className={styles.input}
                placeholder="e.g. john@example.com"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Phone Number</label>
              <input
                type="tel"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleChange}
                required
                className={styles.input}
                placeholder="e.g. +1 555-0199"
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Select Service</label>
              <select
                name="serviceId"
                value={formData.serviceId}
                onChange={handleChange}
                required
                className={styles.select}
              >
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name} (${service.price})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Select Barber</label>
              <select
                name="barberId"
                value={formData.barberId}
                onChange={handleChange}
                required
                className={styles.select}
              >
                {barbers.map((barber) => (
                  <option key={barber._id} value={barber._id}>
                    {barber.name} ({barber.specialty})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Time Slot</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className={styles.input}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? 'BOOKING IN PROGRESS...' : 'CONFIRM APPOINTMENT'}
          </button>
        </form>
      </div>
    </div>
  );
}
