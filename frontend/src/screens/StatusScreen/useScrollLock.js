// Locks page scrolling while a full-screen status screen (maintenance / 404) is shown.
import { useEffect } from 'react';

export default function useScrollLock() {
  useEffect(() => {
    document.documentElement.classList.add('xs-lock');
    return () => document.documentElement.classList.remove('xs-lock');
  }, []);
}
