const admin = require('firebase-admin');

let firebaseApp;

const initializeFirebase = () => {
    if (firebaseApp) return firebaseApp;

    // Use service account credentials from env
    const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

    // In development without credentials, use emulator or mock
    if (!serviceAccount.projectId || serviceAccount.projectId === 'your_project_id') {
        console.warn('⚠️  Firebase credentials not configured. Using demo mode.');
        firebaseApp = { db: null, auth: null, _demo: true };
        return firebaseApp;
    }

    try {
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
        console.log('✅ Firebase Admin SDK initialized');
        return firebaseApp;
    } catch (err) {
        console.error('❌ Firebase initialization error:', err.message);
        firebaseApp = { db: null, auth: null, _demo: true };
        return firebaseApp;
    }
};

let firestoreDb;

const getFirestore = () => {
    const app = initializeFirebase();
    if (app._demo) return null;

    if (!firestoreDb) {
        firestoreDb = admin.firestore();
        firestoreDb.settings({ ignoreUndefinedProperties: true });
    }
    return firestoreDb;
};

const getAuth = () => {
    const app = initializeFirebase();
    if (app._demo) return null;
    return admin.auth();
};

module.exports = { initializeFirebase, getFirestore, getAuth };
