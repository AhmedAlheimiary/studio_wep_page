/* ===================================
   Firebase Configuration
   الإمبراطور متعهد حفلات - محمد الورافي
   =================================== */

const firebaseConfig = {
    apiKey: "AIzaSyDILU-fu8SznaHMF4cSMuujRR7JNtXqefw",
    authDomain: "alambrator-website.firebaseapp.com",
    projectId: "alambrator-website",
    storageBucket: "alambrator-website.firebasestorage.app",
    messagingSenderId: "803078143301",
    appId: "1:803078143301:web:25344c377079bcdcb7122c",
    measurementId: "G-HVEBB0FT0E"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize services
const db = firebase.firestore();
const auth = firebase.auth();
let storage = null;
try {
    storage = firebase.storage();
} catch(e) {
    console.warn('Firebase Storage not available:', e);
}

// Collection reference
const shilatCollection = db.collection('shilat');
