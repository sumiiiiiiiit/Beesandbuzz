// SEO Meta — book/page.js
// Title: Book an Appointment | Bees & Buzz Salon Itahari
// Description: Book your haircut, beard grooming, facial, or bridal makeup session online at Bees & Buzz Unisex Salon in Itahari, Sunsari. Choose your barber & time slot.
// Keywords: book appointment salon Itahari, online booking barber Sunsari
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import StepBarberService from './steps/StepBarberService';
import StepDetails from './steps/StepDetails';
import StepDateTime from './steps/StepDateTime';
import StepPayment from './steps/StepPayment';
import { apiFetch } from '../../lib/api';
import styles from './page.module.css';

const DEFAULT_BARBERS = [
  { _id: '1', name: 'Marcus', specialty: 'EXECUTIVE FADES', imageUrl: '' },
  { _id: '2', name: 'Julian', specialty: 'TRADITIONAL SHAVES', imageUrl: '' },
  { _id: '3', name: 'Adrian', specialty: 'HAIR DUCTOR', imageUrl: '' },
  { _id: '4', name: 'Silas', specialty: 'MODERN TEXTURES', imageUrl: '' }
];

const DEFAULT_SERVICES = [
  { _id: '1', name: 'Haircut', price: 45, duration: 45, description: 'Precision tailoring involving scissor work and clippers to achieve your desired aesthetic. Includes hot towel finish.' },
  { _id: '2', name: 'Hair Perm', price: 85, duration: 90, description: 'Chemical texture service to add volume and movement. Customized to fit your face shape and lifestyle.' },
  { _id: '3', name: 'Hair Color', price: 75, duration: 60, description: 'Professional color consultation and application. From grey blending to bold, high-contrast creative tones.' },
  { _id: '4', name: 'Beard Trim', price: 30, duration: 30, description: 'Sculpting and shaping of facial hair with razor sharp line-ups and beard conditioning oil treatment.' }
];

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [barbers, setBarbers] = useState(DEFAULT_BARBERS);
  const [services, setServices] = useState(DEFAULT_SERVICES);

  // Selection States
  const [selectedBarberId, setSelectedBarberId] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);

  // Details States
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });

  // Date & Time States
  const [selectedDate, setSelectedDate] = useState('');
  const [existingBookings, setExistingBookings] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

  // Payment States
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);

  // Status States
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch initial barbers and services
  useEffect(() => {
    async function loadData() {
      try {
        const [bData, sData] = await Promise.all([
          apiFetch('/api/barbers'),
          apiFetch('/api/services')
        ]);
        if (bData.length > 0) setBarbers(bData);
        if (sData.length > 0) setServices(sData);
      } catch (err) {
        // Safe fallback already seeded
      }
    }
    loadData();
  }, []);

  // Pre-select service/barber from query parameters if they exist
  useEffect(() => {
    const serviceParam = searchParams.get('serviceId');
    const barberParam = searchParams.get('barberId');

    const activeBarbers = barbers.filter(b => b.status === 'Present');

    if (barberParam && activeBarbers.some((b) => b._id === barberParam)) {
      setSelectedBarberId(barberParam);
    } else if (activeBarbers.length > 0 && (!selectedBarberId || !activeBarbers.some((b) => b._id === selectedBarberId))) {
      setSelectedBarberId(activeBarbers[0]._id);
    }

    if (serviceParam && services.some((s) => s._id === serviceParam)) {
      setSelectedServiceIds([serviceParam]);
    } else if (services.length > 0 && selectedServiceIds.length === 0) {
      setSelectedServiceIds([services[0]._id]);
    }
  }, [searchParams, barbers, services]);

  // Fetch existing bookings when barber or date changes to check overlaps
  useEffect(() => {
    if (!selectedBarberId || !selectedDate) {
      setExistingBookings([]);
      return;
    }

    async function fetchBookings() {
      try {
        // Use public endpoint — no auth token needed for slot availability
        const bookings = await apiFetch(`/api/bookings/public?barberId=${selectedBarberId}&date=${selectedDate}`);
        setExistingBookings(bookings.filter((b) => b.status !== 'Cancelled'));
      } catch (err) {
        setErrorMsg('Error loading slots availability.');
      }
    }
    fetchBookings();
  }, [selectedBarberId, selectedDate]);

  // Calculations
  const selectedBarber = barbers.find((b) => b._id === selectedBarberId);
  const selectedServices = services.filter((s) => selectedServiceIds.includes(s._id));
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  const toggleService = (serviceId) => {
    setSelectedServiceIds((prev) => {
      if (prev.includes(serviceId)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((id) => id !== serviceId);
      } else {
        return [...prev, serviceId];
      }
    });
  };

  const handleScreenshotChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScreenshotFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setScreenshotBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmBooking = async () => {
    if (!screenshotBase64) {
      setErrorMsg('Please upload a screenshot of your payment verification.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          serviceIds: selectedServiceIds,
          barberId: selectedBarberId,
          date: selectedDate,
          time: selectedTimeSlot,
          paymentScreenshot: screenshotBase64
        })
      });

      setSuccessMsg('Booking requested successfully! Payment verifying. Redirecting...');
      setTimeout(() => {
        router.push('/');
      }, 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Could not connect to booking server.');
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedServiceIds([]);
    setSelectedTimeSlot('');
    setSelectedDate('');
    setSuccessMsg('');
    setErrorMsg('');
    setScreenshotBase64('');
    setScreenshotFile(null);
  };

  return (
    <div className={styles.pageContainer}>
      <Navbar onBookOpen={resetWizard} />

      <main className={styles.main}>
        <div className="container">
          <div className={styles.bookingCard}>
            {/* Header / Step Indicator */}
            <div className={styles.header}>
              <h1 className={styles.title}>BOOK APPOINTMENT</h1>
              <p className={styles.subtitle}>
                Complete your barber service selection, schedule, and pre-payment.
              </p>

              <div className={styles.stepsIndicator}>
                <div className={`${styles.stepIndicator} ${step >= 1 ? styles.active : ''}`}>
                  <span className={styles.stepNum}>1</span>
                  <span className={styles.stepLabel}>Services</span>
                </div>
                <div className={styles.stepConnector} />
                <div className={`${styles.stepIndicator} ${step >= 2 ? styles.active : ''}`}>
                  <span className={styles.stepNum}>2</span>
                  <span className={styles.stepLabel}>Details</span>
                </div>
                <div className={styles.stepConnector} />
                <div className={`${styles.stepIndicator} ${step >= 3 ? styles.active : ''}`}>
                  <span className={styles.stepNum}>3</span>
                  <span className={styles.stepLabel}>Schedule</span>
                </div>
                <div className={styles.stepConnector} />
                <div className={`${styles.stepIndicator} ${step >= 4 ? styles.active : ''}`}>
                  <span className={styles.stepNum}>4</span>
                  <span className={styles.stepLabel}>Payment</span>
                </div>
              </div>
            </div>

            {/* Status alerts */}
            {errorMsg && <div className={styles.errorMessage}>{errorMsg}</div>}
            {successMsg && <div className={styles.successMessage}>{successMsg}</div>}

            {/* Steps Rendering */}
            {step === 1 && (
              <StepBarberService
                barbers={barbers.filter(b => b.status === 'Present')}
                services={services}
                selectedBarberId={selectedBarberId}
                setSelectedBarberId={setSelectedBarberId}
                selectedServiceIds={selectedServiceIds}
                toggleService={toggleService}
                totalPrice={totalPrice}
                totalDuration={totalDuration}
                onNext={() => setStep(2)}
                styles={styles}
              />
            )}

            {step === 2 && (
              <StepDetails
                formData={formData}
                setFormData={setFormData}
                services={services}
                selectedServiceIds={selectedServiceIds}
                toggleService={toggleService}
                onNext={() => setStep(3)}
                onBack={() => setStep(1)}
                setErrorMsg={setErrorMsg}
                styles={styles}
              />
            )}

            {step === 3 && (
              <StepDateTime
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
                selectedBarber={selectedBarber}
                selectedTimeSlot={selectedTimeSlot}
                setSelectedTimeSlot={setSelectedTimeSlot}
                existingBookings={existingBookings}
                totalDuration={totalDuration}
                onNext={() => setStep(4)}
                onBack={() => setStep(2)}
                setErrorMsg={setErrorMsg}
                styles={styles}
              />
            )}

            {step === 4 && (
              <StepPayment
                totalPrice={totalPrice}
                selectedBarber={selectedBarber}
                selectedServices={selectedServices}
                selectedDate={selectedDate}
                selectedTimeSlot={selectedTimeSlot}
                totalDuration={totalDuration}
                screenshotBase64={screenshotBase64}
                handleScreenshotChange={handleScreenshotChange}
                handleConfirmBooking={handleConfirmBooking}
                loading={loading}
                onBack={() => setStep(3)}
                styles={styles}
              />
            )}
          </div>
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

export default function Book() {
  return (
    <Suspense fallback={<div className={styles.loadingSpinner}>Loading booking setup...</div>}>
      <BookingContent />
    </Suspense>
  );
}
