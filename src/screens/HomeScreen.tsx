import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    ActivityIndicator,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import CachedImage from '../components/CachedImage';
import { CometChat } from '@cometchat/chat-sdk-react-native';
import { getFirestore, collection, limit, query, onSnapshot, doc, getDoc } from '@react-native-firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import AppAlert from '../components/AppAlert';
import { withTimeout } from '../utils/promiseUtils';
import {
    Colors,
    FontSizes,
    FontWeights,
    Spacing,
    BorderRadius,
} from '../constants/theme';

const { width } = Dimensions.get('window');

const quickActions = [
    { id: '1', icon: '📞', label: 'Audio Call', color: '#00E676', nav: null },
    { id: '2', icon: '📹', label: 'Video Call', color: '#00B0FF', nav: null },
    { id: '3', icon: '💬', label: 'Chat', color: '#FF9100', nav: null },
    { id: '4', icon: '👥', label: 'Contacts', color: '#E040FB', nav: 'Users' },
];

export default function HomeScreen() {
    const { user, logout } = useAuth();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(30)).current;
    const [recentUsers, setRecentUsers] = useState<any[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [alertMsg, setAlertMsg] = useState('');
    const [showLogout, setShowLogout] = useState(false);
    const [isInitiating, setIsInitiating] = useState(false);


    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideUp, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        const db = getFirestore();
        const usersCol = collection(db, 'users');
        const q = query(usersCol, limit(20));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs
                .map((doc: any) => ({ id: doc.id, ...doc.data() }))
                .filter((u: any) => u.uid !== user?.uid)
                .slice(0, 5);
            setRecentUsers(list);
            setLoadingUsers(false);
        }, (e) => {
            console.error('Failed to listen to recent users:', e);
            setLoadingUsers(false);
        });

        return () => unsubscribe();
    }, [user]);


    const checkPermissions = async (isVideo: boolean) => {
        try {
            const { PermissionsAndroid, Platform } = require('react-native');
            const permissions = [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
            if (isVideo) {
                permissions.push(PermissionsAndroid.PERMISSIONS.CAMERA);
            }
            if (Platform.OS === 'android') {
                const results = await PermissionsAndroid.requestMultiple(permissions);
                const allGranted = Object.values(results).every(
                    (result) => result === PermissionsAndroid.RESULTS.GRANTED
                );
                return allGranted;
            }
            return true;
        } catch (err) {
            console.warn('[HomeScreen] Permission check error:', err);
            return false;
        }
    };

    const handleCall = async (receiverId: string, receiverName: string, receiverAvatar: string, isVideo: boolean) => {
        if (isInitiating) return;

        const hasPermission = await checkPermissions(isVideo);
        if (!hasPermission) {
            setAlertMsg('Microphone and Camera permissions are required to make calls.');
            return;
        }

        setIsInitiating(true);
        const callType = isVideo ? CometChat.CALL_TYPE.VIDEO : CometChat.CALL_TYPE.AUDIO;
        const call = new CometChat.Call(receiverId, callType, CometChat.RECEIVER_TYPE.USER);
        try {
            const outgoingCall: any = await withTimeout(
                CometChat.initiateCall(call),
                15000,
                'Call initiation timed out. Please check your connection.'
            );
            navigation.navigate('Call', {
                sessionId: outgoingCall.getSessionId(),
                callType: outgoingCall.getType(),
                isIncoming: false,
                callerName: receiverName,
                callerAvatar: receiverAvatar,
            });
        } catch (error: any) {
            console.error('[HomeScreen] Call initiation failed:', error);
            setAlertMsg(error?.message || 'Could not initiate call. Please try again.');
        } finally {
            setIsInitiating(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return Colors.success;
            case 'away': return Colors.warning;
            default: return Colors.textMuted;
        }
    };

    // Display first name only for greeting
    const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

    return (
        <>
            <LinearGradient colors={['#081028', '#0E1A42', '#0A1230']} style={styles.container}>
                {/* Header */}
                <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                    <View>
                        <Text style={styles.greeting}>Welcome back ✨</Text>
                        <Text style={styles.userName}>{displayName}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.headerBtn}>
                            <Text style={{ fontSize: 20 }}>🔔</Text>
                            <View style={styles.notifDot} />
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                <Animated.ScrollView
                    contentContainerStyle={styles.scroll}
                    showsVerticalScrollIndicator={false}
                    style={{ opacity: fadeAnim, transform: [{ translateY: slideUp }] }}
                >
                    {/* Quick Actions */}
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionsGrid}>
                        {quickActions.map((action) => (
                            <TouchableOpacity
                                key={action.id}
                                style={styles.actionCard}
                                activeOpacity={0.7}
                                onPress={() => {
                                    if (action.nav) navigation.navigate(action.nav as any);
                                }}
                            >
                                <LinearGradient
                                    colors={['rgba(20, 30, 60, 0.7)', 'rgba(15, 22, 48, 0.9)']}
                                    style={styles.actionCardInner}
                                >
                                    <View style={[styles.actionIconWrap, { backgroundColor: `${action.color}33` }]}>
                                        <Text style={{ fontSize: 24 }}>{action.icon}</Text>
                                    </View>
                                    <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Recent Contacts */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Contacts</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('MainTabs')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    {loadingUsers ? (
                        <ActivityIndicator color={Colors.primaryStart} style={{ marginTop: 20 }} />
                    ) : (
                        recentUsers.map((u) => (
                            <TouchableOpacity key={u.id} style={styles.userCard} activeOpacity={0.7}>
                                <LinearGradient
                                    colors={['rgba(20, 30, 60, 0.5)', 'rgba(15, 22, 48, 0.7)']}
                                    style={styles.userCardInner}
                                >
                                    <CachedImage
                                        uri={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=0A1228&color=fff`}
                                        style={styles.userAvatar}
                                        priority="low"
                                    />
                                    <View style={styles.userInfo}>
                                        <Text style={styles.userNameText}>{u.name}</Text>
                                        <View style={styles.statusRow}>
                                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(u.status || 'offline') }]} />
                                            <Text style={styles.statusText}>{u.status || 'offline'}</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(u.uid, u.name || u.uid, u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || u.uid)}`, false)}>
                                        <Text style={{ fontSize: 16 }}>📞</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(u.uid, u.name || u.uid, u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || u.uid)}`, true)}>
                                        <Text style={{ fontSize: 16 }}>📹</Text>
                                    </TouchableOpacity>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))
                    )}

                    {recentUsers.length === 0 && !loadingUsers && (
                        <View style={styles.emptyContacts}>
                            <Text style={{ fontSize: 40 }}>👥</Text>
                            <Text style={styles.emptyText}>No contacts yet. Invite friends!</Text>
                        </View>
                    )}
                </Animated.ScrollView>
            </LinearGradient>

            {/* Call Error Banner */}
            {!!alertMsg && (
                <View style={styles.alertOverlay}>
                    <AppAlert message={alertMsg} variant="error" onClose={() => setAlertMsg('')} />
                </View>
            )}

            {/* Logout Confirmation Modal */}
            <Modal transparent visible={showLogout} animationType="fade" onRequestClose={() => setShowLogout(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={{ fontSize: 36, marginBottom: 12 }}>🚪</Text>
                        <Text style={styles.modalTitle}>Log Out?</Text>
                        <Text style={styles.modalSubtitle}>Are you sure you want to log out of Floxly?</Text>
                        <View style={styles.modalBtns}>
                            <TouchableOpacity style={styles.modalCancel} onPress={() => setShowLogout(false)}>
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalLogout} onPress={() => { setShowLogout(false); logout(); }}>
                                <Text style={styles.modalLogoutText}>Log Out</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    alertOverlay: {
        position: 'absolute',
        top: 60,
        left: 16,
        right: 16,
        zIndex: 999,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    modalCard: {
        backgroundColor: '#0E1A42',
        borderRadius: 20,
        padding: 28,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    modalTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8,
    },
    modalSubtitle: {
        color: 'rgba(255,255,255,0.55)',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    modalBtns: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    modalCancel: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.07)',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modalCancelText: {
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '600',
        fontSize: 15,
    },
    modalLogout: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 12,
        backgroundColor: 'rgba(255,82,82,0.15)',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,82,82,0.4)',
    },
    modalLogoutText: {
        color: '#FF5252',
        fontWeight: '700',
        fontSize: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
    },
    greeting: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
    userName: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    headerBtn: { position: 'relative' },
    notifDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.error,
    },
    scroll: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 100,
    },
    sectionTitle: {
        color: Colors.textPrimary,
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
        marginTop: Spacing.md,
    },
    seeAll: {
        color: Colors.primaryStart,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    actionCard: {
        width: (width - Spacing.lg * 2 - Spacing.md) / 2 - 1,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.bgCardBorder,
    },
    actionCardInner: {
        padding: Spacing.lg,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    actionIconWrap: {
        width: 52,
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionLabel: {
        color: Colors.textPrimary,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
    userCard: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.bgCardBorder,
    },
    userCardInner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        gap: Spacing.md,
    },
    userAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.bgInput,
    },
    userInfo: { flex: 1 },
    userNameText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        color: Colors.textMuted,
        fontSize: FontSizes.xs,
        textTransform: 'capitalize',
    },
    callBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(30, 40, 70, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContacts: {
        alignItems: 'center',
        paddingTop: 40,
        gap: Spacing.md,
    },
    emptyText: {
        color: Colors.textMuted,
        fontSize: FontSizes.sm,
    },
});
