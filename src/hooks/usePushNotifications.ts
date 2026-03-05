import { useEffect } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import messaging, { getToken, onTokenRefresh, onMessage } from '@react-native-firebase/messaging';
import { CometChat } from '@cometchat/chat-sdk-react-native';

export const usePushNotifications = (user: any) => {
    useEffect(() => {
        if (!user || Platform.OS !== 'android') return;

        const requestUserPermission = async () => {
            // Fix type mismatch for Platform.Version
            const version = typeof Platform.Version === 'string'
                ? parseInt(Platform.Version, 10)
                : Platform.Version;

            if (version >= 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    console.log('Notification permission denied');
                    return;
                }
            }

            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === 1 || authStatus === 2; // Authorized or Provisional

            if (enabled) {
                console.log('FCM Permission Enabled');
                getFCMToken();
            }
        };

        const getFCMToken = async () => {
            try {
                const token = await getToken(messaging());
                if (token) {
                    console.log('[usePushNotifications] Initial FCM Token:', token);
                } else {
                    console.warn('[usePushNotifications] Initial token is empty');
                }
            } catch (error) {
                console.error('[usePushNotifications] Error getting FCM token:', error);
            }
        };

        requestUserPermission();

        // Listen for token refreshes
        const unsubscribeTokenRefresh = onTokenRefresh(messaging(), token => {
            console.log('[usePushNotifications] FCM Token refreshed:', token);
            CometChat.registerTokenForPushNotification(token)
                .then(() => console.log('[usePushNotifications] Refreshed token registered'))
                .catch(e => console.error('[usePushNotifications] Refresh registration failed:', e));
        });

        // Listen for foreground messages
        const unsubscribeOnMessage = onMessage(messaging(), async remoteMessage => {
            console.log('Foreground message received:', remoteMessage);
        });

        return () => {
            unsubscribeTokenRefresh();
            unsubscribeOnMessage();
        };
    }, []);
};
