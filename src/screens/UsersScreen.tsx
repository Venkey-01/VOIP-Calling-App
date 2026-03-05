import React, { useRef, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Animated,
    ActivityIndicator,
} from 'react-native';
import CachedImage from '../components/CachedImage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { CometChat } from '@cometchat/chat-sdk-react-native';
import GlassInput from '../components/GlassInput';
import { getFirestore, collection, limit, query, onSnapshot, doc, getDoc } from '@react-native-firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import AppAlert from '../components/AppAlert';
import {
    Colors,
    FontSizes,
    FontWeights,
    Spacing,
    BorderRadius,
} from '../constants/theme';

export default function UsersScreen() {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { user: currentUser } = useAuth();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [alertMsg, setAlertMsg] = useState('');
    const [isInitiating, setIsInitiating] = useState(false);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();

        const db = getFirestore();
        const usersCol = collection(db, 'users');
        const q = query(usersCol, limit(50));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const usersList = snapshot.docs
                .map((doc: any) => ({ id: doc.id, ...doc.data() }))
                .filter((u: any) => u.uid !== currentUser?.uid);
            setUsers(usersList);
            setLoading(false);
        }, (error) => {
            console.error('Error listening to users:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [currentUser]);


    const handleCall = async (receiverId: string, isVideo: boolean = false, receiverName?: string, receiverAvatar?: string) => {
        if (isInitiating) return;
        setIsInitiating(true);
        const callType = isVideo ? CometChat.CALL_TYPE.VIDEO : CometChat.CALL_TYPE.AUDIO;
        const receiverType = CometChat.RECEIVER_TYPE.USER;

        const call = new CometChat.Call(receiverId, callType, receiverType);

        try {
            const outgoingCall = await CometChat.initiateCall(call);
            navigation.navigate('Call', {
                sessionId: outgoingCall.getSessionId(),
                callType: outgoingCall.getType(),
                isIncoming: false,
                callerName: receiverName || receiverId,
                callerAvatar: receiverAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(receiverName || receiverId)}`,
            });
        } catch (error: any) {
            console.log('Call failed:', error);
            setAlertMsg(error?.message || 'Could not initiate call. Please try again.');
        } finally {
            setIsInitiating(false);
        }
    };

    const filteredUsers = users.filter((u) =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online': return Colors.success;
            case 'away': return Colors.warning;
            default: return Colors.textMuted;
        }
    };

    return (
        <>
            <LinearGradient colors={['#081028', '#0E1A42', '#0A1230']} style={styles.container}>
                {/* Header */}
                <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                    <Text style={styles.headerTitle}>People</Text>
                </Animated.View>

                {/* Search */}
                <Animated.View style={[styles.searchWrap, { opacity: fadeAnim }]}>
                    <GlassInput
                        placeholder="Search by name or email..."
                        value={search}
                        onChangeText={setSearch}
                        containerStyle={{ marginBottom: 0 }}
                    />
                </Animated.View>

                {/* Online count */}
                <View style={styles.onlineBar}>
                    <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
                    <Text style={styles.onlineText}>
                        {filteredUsers.filter((u) => u.status === 'online').length} users online
                    </Text>
                </View>

                {/* User List */}
                {loading ? (
                    <View style={styles.loader}>
                        <ActivityIndicator size="large" color={Colors.primaryStart} />
                    </View>
                ) : (
                    <Animated.View style={[styles.listWrap, { opacity: fadeAnim }]}>
                        <FlatList
                            data={filteredUsers}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.list}
                            renderItem={({ item, index }) => (
                                <Animated.View
                                    style={{
                                        opacity: fadeAnim,
                                        transform: [
                                            {
                                                translateY: fadeAnim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [20 + index * 5, 0],
                                                }),
                                            },
                                        ],
                                    }}
                                >
                                    <TouchableOpacity style={styles.userCard} activeOpacity={0.7}>
                                        <LinearGradient
                                            colors={['rgba(20, 30, 60, 0.5)', 'rgba(15, 22, 48, 0.7)']}
                                            style={styles.userCardInner}
                                        >
                                            <View style={styles.avatarContainer}>
                                                <CachedImage
                                                    uri={item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=0A1228&color=fff`}
                                                    style={styles.avatar}
                                                    priority="low"
                                                />
                                                <View
                                                    style={[
                                                        styles.statusDotOverlay,
                                                        { backgroundColor: getStatusColor(item.status || 'offline') },
                                                    ]}
                                                />
                                            </View>
                                            <View style={styles.userInfo}>
                                                <Text style={styles.userName}>{item.name}</Text>
                                                <Text style={styles.userId} numberOfLines={1}>{item.email}</Text>
                                            </View>
                                            <TouchableOpacity
                                                style={styles.actionBtn}
                                                onPress={() => handleCall(item.uid, false, item.name, item.avatar)}
                                            >
                                                <Text style={{ fontSize: 18 }}>📞</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={styles.actionBtn}
                                                onPress={() => handleCall(item.uid, true, item.name, item.avatar)}
                                            >
                                                <Text style={{ fontSize: 18 }}>📹</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.actionBtn}>
                                                <Text style={{ fontSize: 18 }}>💬</Text>
                                            </TouchableOpacity>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </Animated.View>
                            )}
                            ListEmptyComponent={
                                <View style={styles.empty}>
                                    <Text style={{ fontSize: 48, color: Colors.textMuted }}>🔍</Text>
                                    <Text style={styles.emptyText}>No users found</Text>
                                </View>
                            }
                        />
                    </Animated.View>
                )}
            </LinearGradient>

            {/* Call Error Banner */}
            {!!alertMsg && (
                <View style={styles.alertOverlay}>
                    <AppAlert message={alertMsg} variant="error" onClose={() => setAlertMsg('')} />
                </View>
            )}
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    alertOverlay: {
        position: 'absolute',
        top: 60,
        left: 16,
        right: 16,
        zIndex: 999,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    searchWrap: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.sm,
    },
    onlineBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.sm,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    onlineText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.xs,
    },
    listWrap: {
        flex: 1,
    },
    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 100,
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
        gap: Spacing.sm,
    },
    avatarContainer: {
        width: 48,
        height: 48,
        position: 'relative',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.bgInput,
    },
    statusDotOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#0E1A42',
    },
    userInfo: {
        flex: 1,
        paddingHorizontal: Spacing.xs,
    },
    userName: {
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
    },
    userId: {
        color: Colors.textMuted,
        fontSize: FontSizes.xs,
        marginTop: 2,
    },
    actionBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(30, 40, 70, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 4,
    },
    empty: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
        gap: Spacing.md,
    },
    emptyText: {
        color: Colors.textMuted,
        fontSize: FontSizes.md,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
