import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    User,
    Auth
} from 'firebase/auth';
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp,
    Firestore
} from 'firebase/firestore';
import type { UserData, InteractionData } from './types';

// Firebase configuration from environment variables
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if Firebase is configured
const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Initialize Firebase only if configured (prevent build errors)
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
}

export { auth, db };

// Auth Functions
export async function signUp(email: string, password: string): Promise<User> {
    if (!auth || !db) throw new Error('Firebase not configured');
    const result = await createUserWithEmailAndPassword(auth, email, password);

    // Create user document in Firestore
    await setDoc(doc(db, 'users', result.user.uid), {
        uid: result.user.uid,
        email: result.user.email,
        createdAt: serverTimestamp(),
        hasConsented: false,
        onboardingCompleted: false,
    });

    return result.user;
}

export async function signIn(email: string, password: string): Promise<User> {
    if (!auth) throw new Error('Firebase not configured');
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
}

export async function signInWithGoogle(): Promise<User> {
    if (!auth || !db || !googleProvider) throw new Error('Firebase not configured');
    const result = await signInWithPopup(auth, googleProvider);

    // Check if user document exists, create if not
    const userDoc = await getDoc(doc(db, 'users', result.user.uid));
    if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', result.user.uid), {
            uid: result.user.uid,
            email: result.user.email,
            createdAt: serverTimestamp(),
            hasConsented: false,
            onboardingCompleted: false,
        });
    }

    return result.user;
}

export async function signOut(): Promise<void> {
    if (!auth) throw new Error('Firebase not configured');
    await firebaseSignOut(auth);
}

// User Data Functions
export async function getUserData(uid: string): Promise<UserData | null> {
    if (!db) return null;
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
        return userDoc.data() as UserData;
    }
    return null;
}

export async function updateUserConsent(uid: string): Promise<void> {
    if (!db) throw new Error('Firebase not configured');
    await updateDoc(doc(db, 'users', uid), {
        hasConsented: true,
        consentedAt: serverTimestamp(),
        onboardingCompleted: true,
    });
}

// Interaction Tracking Functions
export function getTodayDateString(): string {
    return new Date().toISOString().split('T')[0];
}

export async function getInteractionCount(uid: string): Promise<number> {
    if (!db) return 0;
    const today = getTodayDateString();
    const interactionDoc = await getDoc(doc(db, 'interactions', `${uid}_${today}`));

    if (interactionDoc.exists()) {
        const data = interactionDoc.data() as InteractionData;
        return data.count;
    }
    return 0;
}

export async function incrementInteraction(uid: string): Promise<number> {
    if (!db) throw new Error('Firebase not configured');
    const today = getTodayDateString();
    const docRef = doc(db, 'interactions', `${uid}_${today}`);
    const interactionDoc = await getDoc(docRef);

    let newCount: number;

    if (interactionDoc.exists()) {
        const data = interactionDoc.data() as InteractionData;
        newCount = data.count + 1;
        await updateDoc(docRef, {
            count: newCount,
            lastInteractionAt: serverTimestamp(),
        });
    } else {
        newCount = 1;
        await setDoc(docRef, {
            date: today,
            count: newCount,
            lastInteractionAt: serverTimestamp(),
        });
    }

    return newCount;
}

export const MAX_DAILY_INTERACTIONS = 40;

export function getInteractionsRemaining(currentCount: number): number {
    return Math.max(0, MAX_DAILY_INTERACTIONS - currentCount);
}

// Auth State Observer
export function onAuthChange(callback: (user: User | null) => void) {
    if (!auth) {
        // Return a no-op unsubscribe function if not configured
        callback(null);
        return () => { };
    }
    return onAuthStateChanged(auth, callback);
}
