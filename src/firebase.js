import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC0_65NdbQFsuGQJa6eVh1tjZCzRLrmWRo",
  authDomain: "sora-21d86.firebaseapp.com",
  projectId: "sora-21d86",
  storageBucket: "sora-21d86.firebasestorage.app",
  messagingSenderId: "919826283685",
  appId: "1:919826283685:web:81adc294251b34a6ce614c",
  measurementId: "G-Y4VV2HM8T4"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const analytics = isSupported()
  .then((supported) => supported ? getAnalytics(app) : null)
  .catch(() => null);

export default app;
