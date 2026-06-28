'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds

export function useAdminAuth() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('bees_buzz_admin_token');
    setAuthorized(false);
    router.push('/admin');
  }, [router]);

  const login = useCallback((token) => {
    localStorage.setItem('bees_buzz_admin_token', token);
    setAuthorized(true);
    router.push('/admin/dashboard');
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('bees_buzz_admin_token');
    if (!token) {
      setAuthorized(false);
      setLoading(false);
    } else {
      // Decode JWT to check for expiration client-side
      try {
        const payloadBase64 = token.split('.')[1];
        const decodedPayload = JSON.parse(atob(payloadBase64));
        if (decodedPayload.exp && Date.now() >= decodedPayload.exp * 1000) {
          // Token is expired
          logout();
        } else {
          setAuthorized(true);
        }
      } catch (e) {
        // Corrupt token
        logout();
      }
      setLoading(false);
    }
  }, [logout]);

  // Inactivity auto-logout handler
  useEffect(() => {
    if (!authorized) return;

    let timeoutId;

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout();
      }, INACTIVITY_TIMEOUT);
    };

    const activityEvents = ['mousemove', 'keydown', 'mousedown', 'scroll', 'touchstart'];
    
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    // Start initial timer
    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [authorized, logout]);

  return { authorized, loading, login, logout };
}
