import 'expo-dev-client';
import { registerRootComponent } from 'expo';
import messaging from '@react-native-firebase/messaging';
import { voipHandler } from './src/services/VoipNotificationHandler';
import App from './App';

// Background FCM Handler
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('[index.js] Background FCM message:', remoteMessage.data);
    const { type } = remoteMessage.data || {};

    // For any call action, we need cometChat initialized
    if (type === 'call' || type === 'call_cancelled' || type === 'call_ended') {
        try {
            const { initializeCometChat } = require('./src/services/cometChatConfig');
            await initializeCometChat();
        } catch (e) {
            console.error('[index.js] CometChat init failed in background:', e);
        }
    }

    if (type === 'call') {
        await voipHandler.displayCallAndroid(remoteMessage.data);
    } else if (type === 'call_cancelled' || type === 'call_ended') {
        console.log('[index.js] Stopping ringing in background...');
        await voipHandler.stopRinging();
    }
});

registerRootComponent(App);
