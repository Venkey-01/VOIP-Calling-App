import React, { useRef, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import auth, { getAuth, sendPasswordResetEmail } from '@react-native-firebase/auth';
import FloxlyLogo from '../components/FloxlyLogo';
import GradientButton from '../components/GradientButton';
import GlassInput from '../components/GlassInput';
import AppAlert from '../components/AppAlert';
import {
    Colors,
    FontSizes,
    FontWeights,
    Spacing,
} from '../constants/theme';

type Props = {
    navigation: NativeStackNavigationProp<any>;
};

export default function ForgotPasswordScreen({ navigation }: Props) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(40)).current;
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [alertMsg, setAlertMsg] = useState('');
    const [alertVariant, setAlertVariant] = useState<'error' | 'success'>('error');

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 700,
                useNativeDriver: true,
            }),
            Animated.timing(slideUp, {
                toValue: 0,
                duration: 700,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleReset = async () => {
        if (!email.trim()) {
            setAlertVariant('error');
            setAlertMsg('Please enter your email address.');
            return;
        }

        setLoading(true);
        setAlertMsg('');
        try {
            await sendPasswordResetEmail(getAuth(), email.trim().toLowerCase());
            setSent(true);
        } catch (error: any) {
            console.error(error);
            const code = error?.code || '';
            setAlertVariant('error');
            if (code === 'auth/user-not-found') setAlertMsg('No account found with this email.');
            else if (code === 'auth/invalid-email') setAlertMsg('Please enter a valid email address.');
            else setAlertMsg('Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient
            colors={['#081028', '#0E1A42', '#0A1230']}
            style={styles.container}
        >
            {/* Blue glow at top */}
            <View style={styles.topGlow}>
                <LinearGradient
                    colors={['rgba(0, 120, 255, 0.25)', 'rgba(0, 80, 200, 0.08)', 'transparent']}
                    style={styles.topGlowGradient}
                />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Back Button */}
                    <Animated.View style={[styles.backRow, { opacity: fadeAnim }]}>
                        <TouchableOpacity
                            style={styles.backBtn}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Logo */}
                    <Animated.View style={[styles.logoWrap, { opacity: fadeAnim }]}>
                        <View style={styles.logoCenter}>
                            <FloxlyLogo size="md" />
                        </View>
                    </Animated.View>

                    {/* Title */}
                    <Animated.View
                        style={[
                            styles.titleWrap,
                            { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                        ]}
                    >
                        <Text style={styles.title}>
                            {sent ? 'Check Your Email' : 'Forgot Password?'}
                        </Text>
                        <Text style={styles.subtitle}>
                            {sent
                                ? `We've sent a reset link to ${email}. Check your inbox and spam/junk folder — it may take a minute.`
                                : 'No worries! Enter your email address and we\'ll send you a reset link.'}
                        </Text>
                    </Animated.View>

                    {!sent ? (
                        <>
                            {/* Icon */}
                            <Animated.View
                                style={[
                                    styles.iconWrap,
                                    { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                                ]}
                            >
                                <LinearGradient
                                    colors={['rgba(0, 180, 255, 0.15)', 'rgba(0, 100, 255, 0.08)']}
                                    style={styles.iconCircle}
                                >
                                    <Ionicons name="mail-outline" size={48} color={Colors.primaryStart} />
                                </LinearGradient>
                            </Animated.View>

                            {/* Email Input */}
                            <Animated.View
                                style={[
                                    styles.formWrap,
                                    { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                                ]}
                            >
                                <GlassInput
                                    placeholder="Email address"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={(t) => { setEmail(t); setAlertMsg(''); }}
                                />
                            </Animated.View>

                            {/* Alert Banner */}
                            <AppAlert
                                message={alertMsg}
                                variant={alertVariant}
                                onClose={() => setAlertMsg('')}
                            />

                            {/* Send Reset Link Button */}
                            <Animated.View
                                style={[
                                    styles.btnWrap,
                                    { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                                ]}
                            >
                                <GradientButton
                                    title="Send Reset Link"
                                    variant="primary"
                                    loading={loading}
                                    onPress={handleReset}
                                />
                            </Animated.View>
                        </>
                    ) : (
                        <>
                            {/* Success Icon */}
                            <Animated.View style={[styles.iconWrap, { opacity: fadeAnim }]}>
                                <LinearGradient
                                    colors={['rgba(0, 230, 118, 0.15)', 'rgba(0, 200, 83, 0.08)']}
                                    style={styles.iconCircle}
                                >
                                    <Ionicons name="checkmark-circle-outline" size={48} color={Colors.success} />
                                </LinearGradient>
                            </Animated.View>

                            <Animated.View style={[styles.btnWrap, { opacity: fadeAnim }]}>
                                <GradientButton
                                    title="Back to Login"
                                    variant="primary"
                                    onPress={() => navigation.navigate('Login')}
                                />
                            </Animated.View>
                        </>
                    )}

                    {/* Back to login link */}
                    <Animated.View style={[styles.backLink, { opacity: fadeAnim }]}>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.backLinkText}>
                                <Ionicons name="arrow-back" size={14} color={Colors.textSecondary} /> Back to Login
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topGlow: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 300,
        zIndex: 0,
    },
    topGlowGradient: {
        flex: 1,
        borderBottomLeftRadius: 200,
        borderBottomRightRadius: 200,
    },
    keyboardView: {
        flex: 1,
    },
    scroll: {
        flexGrow: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: 60,
        paddingBottom: Spacing.xxl,
    },
    backRow: {
        marginBottom: Spacing.md,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoWrap: {
        marginBottom: Spacing.lg,
        alignItems: 'center',
    },
    logoCenter: {
        alignItems: 'center',
    },
    titleWrap: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    title: {
        color: Colors.textPrimary,
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.extrabold,
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    subtitle: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: Spacing.lg,
    },
    iconWrap: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0, 180, 255, 0.15)',
    },
    formWrap: {
        marginBottom: Spacing.lg,
    },
    btnWrap: {
        marginBottom: Spacing.lg,
    },
    backLink: {
        alignItems: 'center',
        marginTop: Spacing.md,
    },
    backLinkText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
});
