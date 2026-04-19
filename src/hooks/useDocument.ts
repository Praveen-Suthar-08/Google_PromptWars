import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

export function useDocument<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!db) {
      console.warn(`Firestore is not initialized. Cannot fetch ${path}.`);
      setLoading(false);
      return;
    }

    setLoading(true);
    const docRef = doc(db, path);
    
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setData(snapshot.data() as T);
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err) => {
        // Silently handle common connection errors when setup is incomplete
        if (!err.message.includes('offline') && !err.message.includes('permission-denied')) {
          console.error(`Error fetching document ${path}:`, err);
        }
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [path]);

  return { data, loading, error };
}
