/**
 * firebaseConfig.ts
 *
 * @react-native-firebase is initialized automatically via the native google-services.json
 * and GoogleService-Info.plist files — no manual init is needed.
 *
 * Import Firebase services directly from their packages throughout the app:
 *   import auth from '@react-native-firebase/auth';
 *   import firestore from '@react-native-firebase/firestore';
 *   import storage from '@react-native-firebase/storage';
 *   import messaging from '@react-native-firebase/messaging';
 *
 * Usage pattern (RNFirebase instance methods):
 *   auth().signInWithEmailAndPassword(email, password)
 *   firestore().collection('users').get()
 *   auth.GoogleAuthProvider.credential(idToken)  ← static method
 *   firestore.FieldValue.serverTimestamp()        ← static method
 */

// Re-export for any legacy imports (safe to use, adds no overhead)
export { default as auth } from '@react-native-firebase/auth';
export { default as firestore } from '@react-native-firebase/firestore';
export { default as storage } from '@react-native-firebase/storage';
