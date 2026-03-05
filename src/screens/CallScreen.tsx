import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, PermissionsAndroid } from 'react-native';
import CachedImage from '../components/CachedImage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CometChatCalls } from '@cometchat/calls-sdk-react-native';
import { CometChat } from '@cometchat/chat-sdk-react-native';
import { Colors, FontSizes, FontWeights, Spacing } from '../constants/theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import AppAlert from '../components/AppAlert';
// AUTH_KEY is NOT used for generateToken — we use the logged-in user's auth token instead
import { CometChatSoundManager } from '@cometchat/chat-uikit-react-native';
import { voipHandler } from '../services/VoipNotificationHandler';
import { withTimeout } from '../utils/promiseUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Call'>;

export default function CallScreen({ route, navigation }: Props) {
    const { sessionId, callType, isIncoming, callerName, callerAvatar } = route.params;
    const [status, setStatus] = useState(isIncoming ? 'Incoming Call...' : 'Calling...');
    const [muted, setMuted] = useState(false);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [activeCallSettings, setActiveCallSettings] = useState<any>(null);
    const [callToken, setCallToken] = useState<string>('');
    const [alertMsg, setAlertMsg] = useState('');
    const [lastAction, setLastAction] = useState<(() => void) | null>(null);

    // Gets the currently logged-in user's personal auth token (required by generateToken)
    const getUserAuthToken = async (): Promise<string> => {
        const user = await CometChat.getLoggedinUser();
        if (!user) throw new Error('No logged-in user');
        const token = user.getAuthToken();
        if (!token) throw new Error('auth token not available — please log out and back in.');
        return token;
    };

    const checkPermissions = async () => {
        if (Platform.OS !== 'android') return true;
        try {
            const perms = [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
            if (callType === CometChat.CALL_TYPE.VIDEO) {
                perms.push(PermissionsAndroid.PERMISSIONS.CAMERA);
            }
            const results = await PermissionsAndroid.requestMultiple(perms);
            return Object.values(results).every(r => r === PermissionsAndroid.RESULTS.GRANTED);
        } catch (err) {
            console.error('[CallScreen] Permission check failed:', err);
            return false;
        }
    };

    useEffect(() => {
        if (isIncoming) {
            console.log('[CallScreen] Starting in-app ringtone');
            CometChatSoundManager.play('incomingCall');
        } else {
            console.log('[CallScreen] Starting outgoing ringtone');
            CometChatSoundManager.play('outgoingCall');
        }

        return () => {
            console.log('[CallScreen] Stopping in-app ringtone');
            CometChatSoundManager.pause();
        };
    }, [isIncoming]);

    useEffect(() => {
        if (isIncoming) return; // Incoming calls are accepted manually via handleAccept

        // Listen for acceptance/rejection/cancellation
        const callListenerId = 'CallScreenGlobalListener';
        CometChat.addCallListener(
            callListenerId,
            new CometChat.CallListener({
                onOutgoingCallAccepted: async (call: CometChat.Call) => {
                    if (isIncoming) return;
                    console.log('[CallScreen] Outgoing call accepted for session:', call?.getSessionId());
                    const action = async () => {
                        try {
                            const userAuthToken = await getUserAuthToken();
                            const response: any = await withTimeout(
                                CometChatCalls.generateToken(sessionId, userAuthToken),
                                15000,
                                'Failed to generate call token. Please check your connection.'
                            );
                            const actualToken = typeof response === 'string' ? response : response.token;
                            console.log('[CallScreen] Outgoing token generated:', actualToken?.substring(0, 10) + '...');
                            setStatus('Connected');
                            console.log('[CallScreen] Status set to Connected, starting session...');
                            startSession(actualToken);
                            setAlertMsg('');
                            setLastAction(null);
                        } catch (e: any) {
                            console.error('[CallScreen] Outgoing token generation failed:', e);
                            setStatus('Error');
                            setLastAction(() => action);
                            if (e?.message?.includes('auth token')) {
                                setAlertMsg('Your session has expired. Please log out and back in.');
                            } else {
                                setAlertMsg(e?.message || 'Failed to initialize call session.');
                            }
                        }
                    };
                    action();
                },
                onOutgoingCallRejected: (call: CometChat.Call) => {
                    if (isIncoming) return;
                    setStatus('Call Rejected');
                    setTimeout(() => navigation.goBack(), 2000);
                },
                onIncomingCallCancelled: (call: CometChat.Call) => {
                    if (call.getSessionId() === sessionId) {
                        console.log('[CallScreen] Current incoming call cancelled:', call.getSessionId());
                        setStatus('Call Cancelled');
                        setTimeout(() => navigation.goBack(), 2000);
                    } else {
                        console.log('[CallScreen] Ignored cancellation for different session:', call.getSessionId());
                    }
                },
                onCallEndedMessageReceived: (call: CometChat.Call) => {
                    if (call.getSessionId() === sessionId) {
                        console.log('[CallScreen] Current call ended:', call.getSessionId());
                        setStatus('Call Ended');
                        setTimeout(() => navigation.goBack(), 2000);
                    } else {
                        console.log('[CallScreen] Ignored end message for different session:', call.getSessionId());
                    }
                }
            })
        );

        // Pre-set audio mode to Speaker for better production reliability
        // We do this globally for both incoming and outgoing journeys
        try {
            CometChatCalls.setAudioMode(CometChatCalls.AUDIO_MODE.SPEAKER);
            console.log('[CallScreen] Audio mode pre-set to SPEAKER');
        } catch (e) {
            console.warn('[CallScreen] Failed to set initial audio mode:', e);
        }

        return () => {
            CometChat.removeCallListener(callListenerId);
        };
    }, []);

    const startSession = (generatedToken: string) => {
        console.log('[CallScreen] Starting session with token length:', generatedToken?.length);
        console.log('[CallScreen] Call type:', callType);

        const callSettings = new CometChatCalls.CallSettingsBuilder()
            .enableDefaultLayout(true)
            .setIsAudioOnlyCall(callType === CometChat.CALL_TYPE.AUDIO)
            .startWithAudioMuted(false)
            .setCallEventListener(new CometChatCalls.OngoingCallListener({
                onCallEnded: () => {
                    console.log('[CallScreen] Call ended by component (onCallEnded)');
                    CometChatSoundManager.pause();
                    navigation.goBack();
                },
                onCallEndButtonPressed: () => {
                    console.log('[CallScreen] Call end button pressed');
                    CometChat.endCall(sessionId).catch(console.error);
                    CometChatSoundManager.pause();
                    navigation.goBack();
                },
                onError: (error: any) => {
                    console.error('[CallScreen] CometChatCalls error:', error);
                    setStatus('Error');
                    setAlertMsg(error?.message || 'Call error occurred.');
                },
                onUserJoined: (user: any) => {
                    console.log('[CallScreen] User joined:', user?.getUid?.() || user?.uid);
                },
                onUserLeft: (user: any) => {
                    console.log('[CallScreen] User left:', user?.getUid?.() || user?.uid);
                },
                onCallSwitchedToVideo: () => {
                    console.log('[CallScreen] Call switched to video');
                }
            }))
            .build();
        setCallToken(generatedToken);
        setActiveCallSettings(callSettings);
    };

    const handleAccept = async () => {
        console.log('[CallScreen] Accepting call:', sessionId);
        CometChatSoundManager.pause();
        voipHandler.stopRinging(); // Stop background ringing if any

        const hasPerms = await checkPermissions();
        if (!hasPerms) {
            setAlertMsg('Microphone/Camera permissions are required to join the call.');
            return;
        }

        const action = async () => {
            setStatus('Connecting...');
            try {
                // 1. Accept the call in SDK
                await withTimeout(
                    CometChat.acceptCall(sessionId),
                    10000,
                    'Failed to accept call in time.'
                );

                // 2. Generate the token
                console.log('[CallScreen] Call accepted, generating token...');
                const userAuthToken = await getUserAuthToken();
                const response: any = await withTimeout(
                    CometChatCalls.generateToken(sessionId, userAuthToken),
                    15000,
                    'Failed to generate session token.'
                );
                const actualToken = typeof response === 'string' ? response : response.token;
                console.log('[CallScreen] Token generated successfully');
                setStatus('Connected');
                startSession(actualToken);
                setAlertMsg('');
                setLastAction(null);
            } catch (error: any) {
                console.error('[CallScreen] handleAccept sequence failed:', error);
                setStatus('Error');
                setLastAction(() => action);
                if (error?.message?.includes('auth token')) {
                    setAlertMsg('Your session has expired. Please log out and back in.');
                } else {
                    setAlertMsg(error?.message || 'Failed to connect call. Please try again.');
                }
            }
        };

        action();
    };

    const handleReject = () => {
        CometChat.rejectCall(sessionId, CometChat.CALL_STATUS.REJECTED)
            .then(() => navigation.goBack())
            .catch((error) => console.log('Call reject failed:', error));
    };

    const handleEndCall = () => {
        CometChat.endCall(sessionId)
            .then(() => navigation.goBack())
            .catch((error: any) => console.log('Call end failed:', error));
    };

    if (status === 'Connected' && activeCallSettings) {
        if (!CometChatCalls.Component) {
            return (
                <View style={[styles.container, { padding: 40 }]}>
                    <Ionicons name="alert-circle" size={48} color={Colors.error} />
                    <Text style={[styles.callerName, { marginTop: 20 }]}>UI Error</Text>
                    <Text style={styles.callStatus}>Call component failed to load.</Text>
                    <TouchableOpacity style={[styles.controlBtn, styles.endBtn, { marginTop: 40 }]} onPress={handleEndCall}>
                        <Ionicons name="call" size={32} color="#fff" />
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <CometChatCalls.Component
                callSettings={activeCallSettings}
                callToken={callToken}
            />
        );
    }

    return (
        <LinearGradient colors={['#081028', '#0E1A42', '#0A1230']} style={styles.container}>
            <AppAlert message={alertMsg} variant="error" onClose={() => setAlertMsg('')} />
            {/* Background Image / Blur */}
            <CachedImage uri={callerAvatar} style={styles.bgImage} blurRadius={50} priority="high" />
            <View style={styles.overlay} />

            {/* Caller Info */}
            <View style={styles.callerInfo}>
                <View style={styles.avatarContainer}>
                    <CachedImage uri={callerAvatar} style={styles.avatar} priority="high" />
                </View>
                <Text style={styles.callerName}>{callerName}</Text>
                <Text style={styles.callStatus}>{status}</Text>
                {status === 'Error' && lastAction && (
                    <TouchableOpacity
                        style={styles.retryBtn}
                        onPress={() => {
                            setAlertMsg('');
                            lastAction();
                        }}
                    >
                        <Ionicons name="refresh" size={16} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={styles.retryText}>Retry Connection</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Controls */}
            <View style={styles.controls}>
                {isIncoming && status === 'Incoming Call...' ? (
                    <>
                        <TouchableOpacity style={[styles.controlBtn, styles.rejectBtn]} onPress={handleReject}>
                            <Ionicons name="close" size={32} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.controlBtn, styles.acceptBtn]} onPress={handleAccept}>
                            <Ionicons name="call" size={32} color="#fff" />
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity style={[styles.controlBtn, muted && styles.activeBtn]} onPress={() => setMuted(!muted)}>
                            <Ionicons name={muted ? "mic-off" : "mic"} size={28} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.controlBtn, styles.endBtn]} onPress={handleEndCall}>
                            <Ionicons name="call" size={32} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.controlBtn} onPress={() => setVideoEnabled(!videoEnabled)}>
                            <Ionicons name={videoEnabled ? "videocam" : "videocam-off"} size={28} color="#fff" />
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bgImage: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.6,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    callerInfo: {
        alignItems: 'center',
        marginBottom: 100,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.2)',
        marginBottom: Spacing.lg,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.bgCard,
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    callerName: {
        color: '#fff',
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.xs,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    callStatus: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: FontSizes.lg,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xl,
        position: 'absolute',
        bottom: 80,
    },
    controlBtn: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeBtn: {
        backgroundColor: '#fff',
    },
    acceptBtn: {
        backgroundColor: Colors.success,
        width: 72,
        height: 72,
        borderRadius: 36,
    },
    rejectBtn: {
        backgroundColor: Colors.error,
        width: 72,
        height: 72,
        borderRadius: 36,
    },
    endBtn: {
        backgroundColor: Colors.error,
        width: 72,
        height: 72,
        borderRadius: 36,
        transform: [{ rotate: '135deg' }],
    },
    retryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 212, 255, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 16,
        borderWidth: 1,
        borderColor: 'rgba(0, 212, 255, 0.4)',
    },
    retryText: {
        color: '#00D4FF',
        fontSize: 14,
        fontWeight: '600',
    },
});
