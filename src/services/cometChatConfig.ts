import { CometChat } from '@cometchat/chat-sdk-react-native';
import { CometChatCalls } from '@cometchat/calls-sdk-react-native';
import { CometChatUIKit, UIKitSettings } from '@cometchat/chat-uikit-react-native';

export const COMETCHAT_CONSTANTS = {
    APP_ID: process.env.EXPO_PUBLIC_COMETCHAT_APP_ID || '',
    REGION: process.env.EXPO_PUBLIC_COMETCHAT_REGION || '',
    AUTH_KEY: process.env.EXPO_PUBLIC_COMETCHAT_AUTH_KEY || '',
};

export const initializeCometChat = async () => {
    const { APP_ID, REGION, AUTH_KEY } = COMETCHAT_CONSTANTS;

    console.log('[CometChat] Starting initialization with App ID:', APP_ID.substring(0, 5) + '...', 'Region:', REGION);

    const uikitSettings: UIKitSettings = {
        appId: APP_ID,
        authKey: AUTH_KEY,
        region: REGION,
        subscriptionType: CometChat.AppSettings.SUBSCRIPTION_TYPE_ALL_USERS as UIKitSettings['subscriptionType'],
    };

    try {
        await CometChatUIKit.init(uikitSettings);
        console.log('[CometChat] UI Kit initialized successfully');
    } catch (error: any) {
        if (error?.code === 'ERROR_ALREADY_INITIALIZED' || error?.message?.includes('already')) {
            console.log('[CometChat] Already initialized.');
        } else {
            console.error('[CometChat] UIKit initialization failed:', error);
            throw error;
        }
    }

    try {
        const callAppSettings = new CometChatCalls.CallAppSettingsBuilder()
            .setAppId(APP_ID)
            .setRegion(REGION)
            .build();
        await CometChatCalls.init(callAppSettings);
        console.log('[CometChat] Calls initialized successfully');
    } catch (error: any) {
        if (error?.code === 'ERROR_ALREADY_INITIALIZED' || error?.message?.includes('already')) {
            console.log('[CometChat] Calls already initialized.');
        } else {
            console.error('[CometChat] Calls init failed:', error);
        }
    }
};
