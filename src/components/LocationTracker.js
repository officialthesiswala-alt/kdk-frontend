import { useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const SEND_INTERVAL_MS = 60 * 1000; // 1 min

/**
 * Background-capable geolocation tracker for PWA.
 *
 * - Uses Screen Wake Lock API to keep device awake while the PWA is open.
 * - Sends a location update to /api/location/update every minute when enabled.
 * - Re-grabs the wake lock after visibility change (Chrome releases it when
 *   the tab is hidden).
 *
 * Browsers DO NOT allow true headless background GPS from a web page, so the
 * PWA must remain open. This component surfaces that limitation to the user.
 */
export const LocationTracker = ({ enabled }) => {
  const wakeLockRef = useRef(null);
  const intervalRef = useRef(null);
  const warnedRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      cleanup();
      return;
    }

    if (!navigator.geolocation) {
      if (!warnedRef.current) {
        toast.error('Geolocation not supported by this browser');
        warnedRef.current = true;
      }
      return;
    }

    // One-time user notice
    if (!warnedRef.current) {
      toast.info(
        'Live location tracking enabled. Please keep the app open and grant location permission.',
        { duration: 6000 }
      );
      warnedRef.current = true;
    }

    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        }
      } catch (e) {
        console.warn('Wake lock request failed:', e);
      }
    };

    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await axios.post(
              `${API_URL}/api/location/update`,
              {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
              },
              { withCredentials: true }
            );
          } catch (err) {
            console.error('Location update failed:', err);
          }
        },
        (err) => console.warn('Geo error:', err.message),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabled) {
        requestWakeLock();
        sendLocation(); // Catch up after returning to tab
      }
    };

    // Initial hit + periodic
    requestWakeLock();
    sendLocation();
    intervalRef.current = setInterval(sendLocation, SEND_INTERVAL_MS);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cleanup();
    };

    function cleanup() {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (wakeLockRef.current) {
        wakeLockRef.current.release?.().catch(() => {});
        wakeLockRef.current = null;
      }
    }
  }, [enabled]);

  return null;
};
