import React, { useRef, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import FloxlyLogo from '../components/FloxlyLogo';
import GradientButton from '../components/GradientButton';
import {
    Colors,
    FontSizes,
    FontWeights,
    Spacing,
    BorderRadius,
} from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';

const menuItems = [
    { id: '1', icon: '👤', label: 'Edit Profile', color: '#00B0FF' },
    { id: '2', icon: '🛡️', label: 'Privacy & Security', color: '#00E676' },
    { id: '3', icon: '🔔', label: 'Notifications', color: '#FF9100' },
    { id: '4', icon: '🎨', label: 'Appearance', color: '#E040FB' },
    { id: '5', icon: '❓', label: 'Help & Support', color: '#29B6F6' },
    { id: '6', icon: 'ℹ️', label: 'About', color: '#78909C' },
];

export default function ProfileScreen() {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { logout, user } = useAuth();
    const [showLogout, setShowLogout] = useState(false);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

    return (
        <>
            <LinearGradient colors={['#081028', '#0E1A42', '#0A1230']} style={styles.container}>
                {/* Header */}
                <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                    <Text style={styles.headerTitle}>Profile</Text>
                </Animated.View>

                <Animated.ScrollView
                    contentContainerStyle={styles.scroll}
                    showsVerticalScrollIndicator={false}
                    style={{ opacity: fadeAnim }}
                >
                    {/* Avatar Card */}
                    <LinearGradient
                        colors={['rgba(0, 180, 255, 0.1)', 'rgba(0, 100, 255, 0.05)']}
                        style={styles.avatarCard}
                    >
                        <View style={styles.avatarCircle}>
                            <LinearGradient
                                colors={['#00D4FF', '#0066FF']}
                                style={styles.avatarGradient}
                            >
                                <Text style={{ fontSize: 40 }}>👤</Text>
                            </LinearGradient>
                        </View>
                        <Text style={styles.profileName}>{displayName}</Text>
                        <Text style={styles.profileEmail}>{user?.email || 'No email'}</Text>

                        <View style={styles.profileStats}>
                            <View style={styles.profileStat}>
                                <Text style={styles.profileStatNum}>127</Text>
                                <Text style={styles.profileStatLabel}>Calls</Text>
                            </View>
                            <View style={styles.profileStatDivider} />
                            <View style={styles.profileStat}>
                                <Text style={styles.profileStatNum}>48</Text>
                                <Text style={styles.profileStatLabel}>Contacts</Text>
                            </View>
                            <View style={styles.profileStatDivider} />
                            <View style={styles.profileStat}>
                                <Text style={styles.profileStatNum}>24h</Text>
                                <Text style={styles.profileStatLabel}>Talk Time</Text>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Menu Items */}
                    {menuItems.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.menuItem} activeOpacity={0.7}>
                            <LinearGradient
                                colors={['rgba(20, 30, 60, 0.5)', 'rgba(15, 22, 48, 0.7)']}
                                style={styles.menuItemInner}
                            >
                                <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                                    <Text style={{ fontSize: 20 }}>{item.icon}</Text>
                                </View>
                                <Text style={styles.menuLabel}>{item.label}</Text>
                                <Text style={{ fontSize: 16, color: Colors.textMuted }}>▶</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ))}
                </Animated.ScrollView>

                {/* Sticky footer */}
                <View style={styles.stickyFooter}>
                    <GradientButton
                        title="Log Out"
                        variant="secondary"
                        icon={<Text style={{ fontSize: 18 }}>🚪</Text>}
                        onPress={() => setShowLogout(true)}
                        textStyle={{ color: Colors.error }}
                        style={styles.logoutBtn}
                    />
                    <View style={styles.versionWrap}>
                        <FloxlyLogo size="sm" />
                        <Text style={styles.versionText}>Version 1.0.0</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Logout Confirmation Modal */}
            <Modal transparent visible={showLogout} animationType="fade" onRequestClose={() => setShowLogout(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={{ fontSize: 36, marginBottom: 12 }}>🚪</Text>
                        <Text style={styles.modalTitle}>Log Out?</Text>
                        <Text style={styles.modalSub}>Are you sure you want to log out of Floxly?</Text>
                        <View style={styles.modalBtns}>
                            <TouchableOpacity style={styles.modalCancel} onPress={() => setShowLogout(false)}>
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirm}
                                onPress={() => { setShowLogout(false); logout(); }}
                            >
                                <Text style={styles.modalConfirmText}>Log Out</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    scroll: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 60,
    },
    avatarCard: {
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        alignItems: 'center',
        marginBottom: Spacing.xl,
        borderWidth: 1,
        borderColor: 'rgba(0, 180, 255, 0.1)',
    },
    avatarCircle: {
        width: 90,
        height: 90,
        borderRadius: 45,
        marginBottom: Spacing.md,
        ...({
            shadowColor: '#00D4FF',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 10,
        }),
    },
    avatarGradient: {
        width: 90,
        height: 90,
        borderRadius: 45,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileName: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        marginBottom: 4,
    },
    profileEmail: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
        marginBottom: Spacing.lg,
    },
    profileStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
    },
    profileStat: {
        alignItems: 'center',
    },
    profileStatNum: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    profileStatLabel: {
        color: Colors.textMuted,
        fontSize: FontSizes.xs,
        marginTop: 2,
    },
    profileStatDivider: {
        width: 1,
        height: 36,
        backgroundColor: Colors.bgInputBorder,
    },
    menuItem: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.bgCardBorder,
    },
    menuItemInner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        gap: Spacing.md,
    },
    menuIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuLabel: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    stickyFooter: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.xl,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.06)',
    },
    logoutBtn: {
        borderWidth: 1,
        borderColor: `${Colors.error}40`,
    },
    versionWrap: {
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.lg,
    },
    versionText: {
        color: Colors.textMuted,
        fontSize: FontSizes.xs,
    },
    // Modal styles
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
    modalSub: {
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
    modalConfirm: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 12,
        backgroundColor: 'rgba(255,82,82,0.15)',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,82,82,0.4)',
    },
    modalConfirmText: {
        color: '#FF5252',
        fontWeight: '700',
        fontSize: 15,
    },
});
