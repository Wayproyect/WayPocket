import { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

/**
 * Hook para interactuar con una subcolección del usuario actual en Firestore.
 * @param {string} subCollectionName - Nombre de la subcolección (ej. "incomeSources", "creditCards")
 * @returns { data, loading, error, addDocument, deleteDocument, updateDocument }
 */
export const useFirestore = (subCollectionName) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser || !subCollectionName) {
      setData([]);
      setLoading(false);
      return;
    }

    const collectionRef = collection(db, `users/${currentUser.uid}/${subCollectionName}`);
    // Opcional: ordenar por fecha de creación descendente si es necesario
    // const q = query(collectionRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      collectionRef, // O la query `q`
      (snapshot) => {
        const results = [];
        snapshot.forEach((doc) => {
          results.push({ id: doc.id, ...doc.data() });
        });
        setData(results);
        setLoading(false);
      },
      (err) => {
        console.error(`Error fetching ${subCollectionName}:`, err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, subCollectionName]);

  const addDocument = async (docData) => {
    if (!currentUser) return;
    try {
      const collectionRef = collection(db, `users/${currentUser.uid}/${subCollectionName}`);
      await addDoc(collectionRef, {
        ...docData,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error(`Error adding to ${subCollectionName}:`, err);
      throw err;
    }
  };

  const deleteDocument = async (id) => {
    if (!currentUser) return;
    try {
      const docRef = doc(db, `users/${currentUser.uid}/${subCollectionName}`, id);
      await deleteDoc(docRef);
    } catch (err) {
      console.error(`Error deleting from ${subCollectionName}:`, err);
      throw err;
    }
  };

  const updateDocument = async (id, updates) => {
    if (!currentUser) return;
    try {
      const docRef = doc(db, `users/${currentUser.uid}/${subCollectionName}`, id);
      await updateDoc(docRef, updates);
    } catch (err) {
      console.error(`Error updating ${subCollectionName}:`, err);
      throw err;
    }
  };

  return { data, loading, error, addDocument, deleteDocument, updateDocument };
};
