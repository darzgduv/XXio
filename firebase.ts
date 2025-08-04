
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, serverTimestamp, enableIndexedDbPersistence } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDVuxZ55NtoCO0KrljisN7qpyT75p-FkgA",
  authDomain: "dar-z-wallet.firebaseapp.com",
  projectId: "dar-z-wallet",
  storageBucket: "dar-z-wallet.appspot.com",
  messagingSenderId: "1093863488859",
  appId: "1:1093863488859:web:c6a1e9488a113a1a9e310a",
  measurementId: "G-9K52J1J27P"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Enable offline persistence
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled
      // in one tab at a time.
      console.warn('Firebase persistence failed: multiple tabs open.');
    } else if (err.code == 'unimplemented') {
      // The current browser does not support all of the
      // features required to enable persistence
      console.warn('Firebase persistence not available in this browser.');
    }
  });


// Function to generate a random alphanumeric string in lowercase
const generateRandomUsername = (length: number) => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Listen for auth state changes to create user document
onAuthStateChanged(auth, async (user) => {
  if (user) {
    // User is signed in.
    const userRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) {
      // New user, create a document for them.
       const username = (user.email?.split('@')[0] || generateRandomUsername(8)).toLowerCase();
      try {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'New User',
          username: username,
          photoURL: user.photoURL || `https://placehold.co/128x128.png`,
          createdAt: serverTimestamp(),
          balance: 1000, // Starting balance for new users
          frozen: false,
        });
        console.log("User document created for new user:", user.uid);
      } catch (error) {
        console.error("Error creating user document:", error);
      }
    }
  }
});


// Helper to call Cloud Functions
const callFunction = (functionName: string, data?: unknown) => {
    const func = httpsCallable(functions, functionName);
    return func(data);
};

export { app, auth, db, functions, callFunction };
    