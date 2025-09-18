
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  "projectId": "procoach-ai",
  "appId": "1:859310459891:web:693ea00fb89b53836b2086",
  "storageBucket": "procoach-ai.firebasestorage.app",
  "apiKey": "AIzaSyBwd8ncA5Lt4fruV_xLB83DKVM8Duldrwg",
  "authDomain": "procoach-ai.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "859310459891"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth };
