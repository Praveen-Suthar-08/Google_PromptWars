import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../services/firebase';

export function useRealtime<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!rtdb) {
      console.warn(`Realtime Database is not initialized. Cannot fetch ${path}.`);
      setLoading(false);
      return;
    }

    setLoading(true);
    const dbRef = ref(rtdb, path);
    
    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
        setData(snapshot.val() as T);
        setLoading(false);
      },
      (err) => {
        // Silently handle common connection errors when setup is incomplete
        if (!err.message.includes('offline') && !err.message.includes('permission_denied')) {
          console.error(`Error fetching RTDB path ${path}:`, err);
        }
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [path]);

  return { data, loading, error };
}
