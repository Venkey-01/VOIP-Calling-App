import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CometChat } from '@cometchat/chat-sdk-react-native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { CometChatSoundManager } from '@cometchat/chat-uikit-react-native';

export const useIncomingCalls = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    useEffect(() => {
        const listenerID = "GLOBAL_INCOMING_CALL_LISTENER";

        CometChat.addCallListener(
            listenerID,
            new CometChat.CallListener({
                onIncomingCallReceived: (call: CometChat.Call) => {
                    console.log("[useIncomingCalls] Incoming call received object:", JSON.stringify(call));
                    console.log("[useIncomingCalls] Session ID:", call.getSessionId());
                    const sender = call.getSender();
                    console.log("[useIncomingCalls] Navigating to Call screen...");
                    navigation.navigate('Call', {
                        sessionId: call.getSessionId(),
                        callType: call.getType(),
                        isIncoming: true,
                        callerName: sender?.getName() || 'Unknown',
                        callerAvatar: sender?.getAvatar() || `https://ui-avatars.com/api/?name=Unknown`,
                    });
                },
                onOutgoingCallAccepted: (call: CometChat.Call) => {
                    console.log("Outgoing call accepted:", call);
                },
                onOutgoingCallRejected: (call: CometChat.Call) => {
                    console.log("Outgoing call rejected:", call);
                },
                onIncomingCallCancelled: (call: CometChat.Call) => {
                    console.log("Incoming call cancelled:", call);
                    CometChatSoundManager.pause();
                    navigation.goBack();
                }
            })
        );

        return () => {
            CometChat.removeCallListener(listenerID);
        };
    }, [navigation]);
};
