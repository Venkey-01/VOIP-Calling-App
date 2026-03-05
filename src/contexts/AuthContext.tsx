import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import auth, { getAuth, onAuthStateChanged, FirebaseAuthTypes } from '@react-native-firebase/auth';
import { CometChat } from '@cometchat/chat-sdk-react-native';
import { COMETCHAT_CONSTANTS, initializeCometChat } from '../services/cometChatConfig';
import { getFirestore, collection, doc, setDoc, updateDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { ActivityIndicator, View, Text, Platform, PermissionsAndroid, AppState, AppStateStatus } from 'react-native';
import messaging, { getMessaging, getToken } from '@react-native-firebase/messaging';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as SplashScreen from 'expo-splash-screen';
import { consumePendingAnsweredCall, isPendingStale } from '../services/PendingCallManager';
import { voipHandler } from '../services/VoipNotificationHandler';

interface AuthContextType {
    user: FirebaseAuthTypes.User | null;
    loading: boolean;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

// Helper to create + login CometChat user
const createAndLoginCometChatUser = async (usr: FirebaseAuthTypes.User) => {
    const name = usr.displayName || usr.email?.split('@')[0] || 'User';
    const avatar = usr.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

    const cometChatUser = new CometChat.User(usr.uid);
    cometChatUser.setName(name);
    cometChatUser.setAvatar(avatar);

    await CometChat.createUser(cometChatUser, COMETCHAT_CONSTANTS.AUTH_KEY);
    await CometChat.login(usr.uid, COMETCHAT_CONSTANTS.AUTH_KEY);
    console.log('[AuthContext] CometChat: user created & logged in');
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
    const [loading, setLoading] = useState(true);
    const isMounted = useRef(true);
    const isLoggingIn = useRef(false);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    console.log('[AuthProvider] Initializing CometChat...');
    initializeCometChat().then(() => console.log('[AuthProvider] CometChat initialized'))
        .catch((e: any) =>
            console.warn('[AuthProvider] CometChat init failed (non-fatal):', e?.message)
        );
    // Initialize VoIP handler early to request permissions and setup listeners
    console.log('[AuthProvider] Initializing VoIP Handler...');
    voipHandler.initialize().then(() => console.log('[AuthProvider] VoIP Handler initialized'))
        .catch((e: any) =>
            console.warn('[AuthProvider] VoIP init failed (non-fatal):', e?.message)
        );

    useEffect(() => {
        const requestPermissions = async () => {
            if (Platform.OS !== 'android') return;
            try { await messaging().requestPermission(); } catch (e) { }
            try {
                const version = typeof Platform.Version === 'string'
                    ? parseInt(Platform.Version, 10)
                    : Platform.Version;

                const perms = [
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
                ];

                if (version >= 33) {
                    perms.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
                } else {
                    perms.push(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
                    perms.push(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE);
                }

                console.log('[AuthContext] Requesting permissions:', perms);
                const results = await PermissionsAndroid.requestMultiple(perms);
                console.log('[AuthContext] Permission results:', results);
            } catch (err) {
                console.warn('[AuthContext] Permission request failed:', err);
            }
        };
        requestPermissions();
    }, []);

    useEffect(() => {
        const handlePendingCall = async () => {
            const pending = await consumePendingAnsweredCall();
            if (pending && !isPendingStale(pending)) {
                try { await CometChat.acceptCall(pending.sessionId); } catch (err) { }
            }
        };
        handlePendingCall();
    }, []);

    useEffect(() => {
        let fallbackTimerId: ReturnType<typeof setTimeout> | null = null;

        const clearFallback = () => {
            if (fallbackTimerId !== null) {
                clearTimeout(fallbackTimerId);
                fallbackTimerId = null;
            }
        };

        console.log('[AuthProvider] Subscribing to auth state changes...');
        const unsubscribe = onAuthStateChanged(getAuth(), (usr) => {
            console.log('[AuthProvider] Auth state changed:', usr ? 'User Logged In' : 'No User');
            clearFallback();
            if (isMounted.current) {
                setUser(usr);
                setLoading(false);
            }
        });

        return () => {
            clearFallback();
            unsubscribe();
        };
    }, []);

    // ─── Background Setup Effect (Non-blocking) ──────────────────────────────
    useEffect(() => {
        if (!user) return;

        const setupUser = async () => {
            if (isLoggingIn.current) return;
            try {
                // 1. Ensure CometChat is logged in with a valid session
                let cometUser: CometChat.User | null = null;
                console.log('[AuthContext] Ensuring CometChat session for UID:', user.uid);
                isLoggingIn.current = true;

                try {
                    cometUser = await CometChat.login(user.uid, COMETCHAT_CONSTANTS.AUTH_KEY);
                    console.log('[AuthContext] CometChat login/refresh successful');
                } catch (loginError: any) {
                    if (loginError.code === 'ERR_ALREADY_LOGGED_IN') {
                        console.log('[AuthContext] CometChat already logged in, verifying session...');
                        cometUser = await CometChat.getLoggedinUser();
                    } else if (loginError.code === 'ERR_UID_NOT_FOUND') {
                        console.log('[AuthContext] UID not found, creating user...');
                        await createAndLoginCometChatUser(user);
                        cometUser = await CometChat.getLoggedinUser();
                    } else {
                        // If we get an error like "auth token does not exist" here, 
                        // we should probably logout and retry, but login with AUTH_KEY 
                        // should have handled it.
                        console.error('[AuthContext] CometChat login failed:', loginError);
                        throw loginError;
                    }
                } finally {
                    isLoggingIn.current = false;
                }

                // 2. Only register token if we have a verified session
                if (cometUser && Platform.OS === 'android') {
                    const fcmToken = await getToken(getMessaging());
                    if (fcmToken) {
                        console.log('[AuthContext] Registering FCM token:', fcmToken);
                        try {
                            await CometChat.registerTokenForPushNotification(fcmToken);
                            console.log('[AuthContext] FCM token registered successfully');
                        } catch (regErr: any) {
                            console.error('[AuthContext] FCM registration failed:', regErr);
                        }
                    } else {
                        console.warn('[AuthContext] No FCM token found');
                    }
                }
            } catch (err: any) {
                // Suppress the redundant "already logged in" errors but log others
                if (err?.code !== 'ERR_ALREADY_LOGGED_IN') {
                    console.warn('[AuthContext] Background setup error:', err);
                }
            }
        };

        setupUser();
    }, [user]);

    // ─── Presence Management (Online/Offline) ────────────────────────────────
    useEffect(() => {
        if (!user) return;

        const db = getFirestore();
        const updateStatus = async (status: 'online' | 'offline') => {
            try {
                const userRef = doc(db, 'users', user.uid);
                await setDoc(userRef, {
                    status,
                    lastSeen: serverTimestamp(),
                }, { merge: true });
                console.log(`[AuthContext] Presence: ${status}`);
            } catch (err) {
                console.warn('[AuthContext] Presence update failed:', err);
            }
        };

        const handleAppStateChange = (nextAppState: AppStateStatus) => {
            if (nextAppState === 'active') {
                updateStatus('online');
            } else if (nextAppState.match(/inactive|background/)) {
                updateStatus('offline');
            }
        };

        const subscription = AppState.addEventListener('change', handleAppStateChange);

        // ─── Incoming Call Listeners ──────────────────────────────────────────
        // 1. Foreground FCM handler (for incoming calls specifically)
        const unsubscribeMessaging = messaging().onMessage(async remoteMessage => {
            console.log('[AuthContext] Foreground FCM message received:', remoteMessage.data);
            if (remoteMessage.data?.type === 'call') {
                voipHandler.displayCallAndroid(remoteMessage.data);
            }
        });

        // 2. CometChat Call Listener (for in-app call state sync)
        const cometCallListenerId = 'AuthContextGlobalCallListener';
        CometChat.addCallListener(
            cometCallListenerId,
            new CometChat.CallListener({
                onIncomingCallReceived: (call: CometChat.Call) => {
                    console.log('[AuthContext] Global incoming call received');
                    // Notification handles the display, but we can also use this 
                    // to trigger in-app UI if needed.
                },
                onIncomingCallCancelled: (call: CometChat.Call) => {
                    console.log('[AuthContext] Global call cancelled');
                    voipHandler.stopRinging();
                }
            })
        );

        // Initial online status
        updateStatus('online');

        return () => {
            subscription.remove();
            unsubscribeMessaging();
            CometChat.removeCallListener(cometCallListenerId);
        };
    }, [user]);

    const logout = async () => {
        setLoading(true);
        try {
            if (user) {
                try {
                    const db = getFirestore();
                    const userRef = doc(db, 'users', user.uid);
                    await updateDoc(userRef, {
                        status: 'offline',
                        lastSeen: serverTimestamp()
                    });
                } catch (e) { }
            }
            await auth().signOut();
            try { await CometChat.logout(); } catch (e) { }
            try {
                await GoogleSignin.revokeAccess();
                await GoogleSignin.signOut();
            } catch (e) { }
        } catch (error) {
            console.error('[AuthContext] Logout failed', error);
        } finally {
            if (isMounted.current) {
                setUser(null);
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        if (!loading) {
            SplashScreen.hideAsync().catch(() => { });
        }
    }, [loading]);

    console.log('[AuthContext] Rendering Provider:', { hasUser: !!user, loading });

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' }}>
                <ActivityIndicator size="large" color="#00D4FF" />
                <Text style={{ color: '#FFFFFF', marginTop: 16, fontSize: 16, fontWeight: '600' }}>Starting Floxly…</Text>
                <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 8, fontSize: 10 }}>Checking authentication...</Text>
            </View>
        );
    }

    return (
        <AuthContext.Provider value={{ user, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
