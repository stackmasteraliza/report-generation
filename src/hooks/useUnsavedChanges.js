import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const useUnsavedChanges = (hasUnsavedChanges) => {
  const [showWarning, setShowWarning] = useState(false);
  const [nextLocation, setNextLocation] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isNavigatingRef = useRef(false);

  // Browser beforeunload event (for page refresh, close, external navigation)
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges && !isNavigatingRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Intercept link clicks to show warning
  useEffect(() => {
    const handleClick = (e) => {
      if (!hasUnsavedChanges || isNavigatingRef.current) return;

      const target = e.target.closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http')) return;

      // Check if it's a different route
      if (href !== location.pathname) {
        e.preventDefault();
        setNextLocation(href);
        setShowWarning(true);
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [hasUnsavedChanges, location.pathname]);

  const confirmNavigation = useCallback(() => {
    isNavigatingRef.current = true;
    setShowWarning(false);
    
    if (nextLocation) {
      navigate(nextLocation);
    }
    
    // Reset after navigation
    setTimeout(() => {
      isNavigatingRef.current = false;
      setNextLocation(null);
    }, 100);
  }, [nextLocation, navigate]);

  const cancelNavigation = useCallback(() => {
    setShowWarning(false);
    setNextLocation(null);
  }, []);

  const handleNavigation = useCallback((path) => {
    if (hasUnsavedChanges && !isNavigatingRef.current) {
      setNextLocation(path);
      setShowWarning(true);
      return false;
    }
    navigate(path);
    return true;
  }, [hasUnsavedChanges, navigate]);

  return {
    showWarning,
    confirmNavigation,
    cancelNavigation,
    handleNavigation,
  };
};
