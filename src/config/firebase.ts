import { initializeApp, FirebaseApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAnalytics } from "firebase/analytics";
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

const firebaseConfig = {
  apiKey: "AIzaSyDMPy-lr_1MAEFRpzk_ZNLLoRTmrkx1Bic",
  authDomain: "waypoket.firebaseapp.com",
  projectId: "waypoket",
  storageBucket: "waypoket.firebasestorage.app",
  messagingSenderId: "1028973336731",
  appId: "1:1028973336731:web:638a72a78ff19b6cd40e3e",
  measurementId: "G-HLWJHK2VW1",
  recaptchaSiteKey: "6Ld5qigtAAAAAMjESeUuJX5I8QHyhk5gjmUNeyeH"
};

const app: FirebaseApp = initializeApp(firebaseConfig);

// Initialize App Check
export const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider(firebaseConfig.recaptchaSiteKey),
  isTokenAutoRefreshEnabled: true
});

const analytics = getAnalytics(app);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

export default app;
