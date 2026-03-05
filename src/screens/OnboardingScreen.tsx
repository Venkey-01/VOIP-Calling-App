import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Animated,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import FloxlyLogo from '../components/FloxlyLogo';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows, Gradients } from '../constants/theme';

const { width, height } = Dimensions.get('window');

type Props = {
    navigation: NativeStackNavigationProp<any>;
};

export default function OnboardingScreen({ navigation }: Props) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(40)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;
    const globePulse = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Staggered entrance animations
        Animated.sequence([
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ]),
            Animated.timing(slideUp, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        // Continuous globe pulse
        Animated.loop(
            Animated.sequence([
                Animated.timing(globePulse, {
                    toValue: 1.05,
                    duration: 3000,
                    useNativeDriver: true,
                }),
                Animated.timing(globePulse, {
                    toValue: 1,
                    duration: 3000,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    return (
        <LinearGradient colors={['#050A18', '#0A1228', '#081020']} style={styles.container}>
            {/* Logo */}
            <View style={styles.header}>
                <FloxlyLogo size="sm" />
            </View>

            {/* Globe Image Area */}
            <Animated.View
                style={[
                    styles.globeContainer,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: Animated.multiply(scaleAnim, globePulse) }],
                    },
                ]}
            >
                <LinearGradient
                    colors={['#0066FF', '#00AAFF', '#0044CC']}
                    style={styles.globe}
                    start={{ x: 0.3, y: 0.2 }}
                    end={{ x: 0.8, y: 0.9 }}
                >
                    {/* Globe grid lines */}
                    <View style={styles.globeGrid}>
                        <View style={[styles.gridLine, { transform: [{ rotate: '0deg' }] }]} />
                        <View style={[styles.gridLine, { transform: [{ rotate: '30deg' }] }]} />
                        <View style={[styles.gridLine, { transform: [{ rotate: '60deg' }] }]} />
                        <View style={[styles.gridLine, { transform: [{ rotate: '90deg' }] }]} />
                        <View style={[styles.gridLine, { transform: [{ rotate: '120deg' }] }]} />
                        <View style={[styles.gridLine, { transform: [{ rotate: '150deg' }] }]} />
                        {/* Horizontal grid */}
                        <View style={styles.equator} />
                        <View style={[styles.equator, { top: '30%' }]} />
                        <View style={[styles.equator, { top: '70%' }]} />
                    </View>
                    {/* Continents simulation */}
                    <View style={[styles.continent, { top: '25%', left: '20%', width: 50, height: 35 }]} />
                    <View style={[styles.continent, { top: '35%', left: '50%', width: 40, height: 30 }]} />
                    <View style={[styles.continent, { top: '50%', left: '30%', width: 30, height: 20 }]} />
                    <View style={[styles.continent, { top: '20%', right: '15%', width: 25, height: 40 }]} />
                </LinearGradient>
                {/* Glow behind globe */}
                <View style={styles.globeGlow} />
            </Animated.View>

            {/* Bottom Content */}
            <Animated.View
                style={[
                    styles.bottomContent,
                    { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                ]}
            >
                <Text style={styles.subtitle}>CONNECT INSTANTLY</Text>
                <Text style={styles.title}>
                    Share <Text style={styles.titleHighlight}>Moment</Text>
                </Text>
                <Text style={styles.title}>Around You!</Text>

                {/* User Avatars */}
                <View style={styles.avatarsRow}>
                    <View style={styles.avatarStack}>
                        <View style={[styles.avatar, { backgroundColor: '#FF6B6B', zIndex: 4 }]}>
                            <Ionicons name="person" size={16} color="#fff" />
                        </View>
                        <View style={[styles.avatar, { backgroundColor: '#4ECDC4', marginLeft: -10, zIndex: 3 }]}>
                            <Ionicons name="person" size={16} color="#fff" />
                        </View>
                        <View style={[styles.avatar, { backgroundColor: '#45B7D1', marginLeft: -10, zIndex: 2 }]}>
                            <Ionicons name="person" size={16} color="#fff" />
                        </View>
                        <View style={[styles.avatarCount, { marginLeft: -10, zIndex: 1 }]}>
                            <Text style={styles.avatarCountText}>+17 M</Text>
                        </View>
                    </View>
                    <Text style={styles.usersText}>Our regular{'\n'}users</Text>
                </View>

                {/* Bottom actions */}
                <View style={styles.bottomActions}>
                    <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                        <Text style={styles.skipText}>Skip</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.nextBtn}
                        onPress={() => navigation.navigate('SignUp')}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['rgba(0, 180, 255, 0.2)', 'rgba(0, 100, 255, 0.15)']}
                            style={styles.nextBtnInner}
                        >
                            <Ionicons name="arrow-forward" size={24} color={Colors.primaryStart} />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: Spacing.lg,
    },
    globeContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    globe: {
        width: width * 0.7,
        height: width * 0.7,
        borderRadius: width * 0.35,
        overflow: 'hidden',
        position: 'relative',
    },
    globeGlow: {
        position: 'absolute',
        width: width * 0.9,
        height: width * 0.9,
        borderRadius: width * 0.45,
        backgroundColor: 'rgba(0, 100, 255, 0.08)',
        zIndex: -1,
    },
    globeGrid: {
        ...StyleSheet.absoluteFillObject,
    },
    gridLine: {
        position: 'absolute',
        width: 1,
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        left: '50%',
    },
    equator: {
        position: 'absolute',
        width: '100%',
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        top: '50%',
    },
    continent: {
        position: 'absolute',
        backgroundColor: 'rgba(0, 200, 120, 0.35)',
        borderRadius: 10,
    },
    bottomContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    subtitle: {
        color: Colors.primaryStart,
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.semibold,
        letterSpacing: 3,
        marginBottom: Spacing.sm,
    },
    title: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xxxl,
        fontWeight: FontWeights.extrabold,
        lineHeight: 46,
    },
    titleHighlight: {
        color: Colors.primaryStart,
    },
    avatarsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.lg,
        gap: Spacing.md,
    },
    avatarStack: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.bgDark,
    },
    avatarCount: {
        height: 36,
        borderRadius: 18,
        paddingHorizontal: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 150, 255, 0.2)',
        borderWidth: 2,
        borderColor: Colors.bgDark,
    },
    avatarCountText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
    },
    usersText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.xs,
        lineHeight: 16,
    },
    bottomActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: Spacing.xl,
    },
    skipText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    nextBtn: {
        width: 56,
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(0, 180, 255, 0.3)',
    },
    nextBtnInner: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
