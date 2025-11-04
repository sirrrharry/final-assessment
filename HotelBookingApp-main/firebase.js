import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyC5Em8V4GqdhLEKLfHLhY7A31pNkvs6_E8",
  authDomain: "hotelbooking-725dd.firebaseapp.com",
  projectId: "hotelbooking-725dd",
  storageBucket: "hotelbooking-725dd.firebasestorage.app",
  messagingSenderId: "393114752901",
  appId: "1:393114752901:web:efbfe37d86da5e955696ec",
  measurementId: "G-WHY0BQ7GD6"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

const db = getFirestore(app);

export { auth, db };
export default app;