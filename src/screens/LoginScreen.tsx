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
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import auth, { getAuth, signInWithEmailAndPassword, signInWithCredential, GoogleAuthProvider } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import FloxlyLogo from '../components/FloxlyLogo';
import GradientButton from '../components/GradientButton';
import GlassInput from '../components/GlassInput';
import Divider from '../components/Divider';
import {
    Colors,
    FontSizes,
    FontWeights,
    Spacing,
} from '../constants/theme';

type Props = {
    navigation: NativeStackNavigationProp<any>;
};

export default function LoginScreen({ navigation }: Props) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(50)).current;
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        GoogleSignin.configure({
            webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
        });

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

    const getAuthErrorMessage = (code: string): string => {
        switch (code) {
            case 'auth/invalid-credential':
            case 'auth/wrong-password':
            case 'auth/user-not-found':
                return 'Incorrect email or password. If you signed up with Google, use "Continue with Google" instead.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            case 'auth/user-disabled':
                return 'This account has been disabled. Contact support.';
            case 'auth/too-many-requests':
                return 'Too many attempts. Please wait a moment and try again.';
            case 'auth/network-request-failed':
                return 'Network error. Please check your connection.';
            case 'auth/email-already-in-use':
                return 'This email is already registered. Try logging in instead.';
            case 'auth/operation-not-allowed':
                return 'Email/password sign-in is disabled. Please use Google Sign-In.';
            default:
                return `Sign in failed (${code || 'unknown'}). Please try again.`;
        }
    };

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            setErrorMsg('Please enter your email and password.');
            return;
        }

        setLoading(true);
        setErrorMsg('');
        try {
            await signInWithEmailAndPassword(getAuth(), email.trim().toLowerCase(), password);
            // Navigation handled automatically by AuthContext onAuthStateChanged
        } catch (error: any) {
            const code = error?.code || '';
            console.error('[Login] Error:', code, error?.message);
            setErrorMsg(getAuthErrorMessage(code));
            setLoading(false);
        }
        // NOTE: Do NOT call setLoading(false) on success here —
        // AuthContext.onAuthStateChanged fires and calls it after CometChat setup.
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            setErrorMsg('');
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            const idToken = (userInfo.data as any)?.idToken || (userInfo as any).idToken;
            if (!idToken) {
                throw new Error('Google sign-in failed: no ID token received.');
            }
            const credential = GoogleAuthProvider.credential(idToken);
            await signInWithCredential(getAuth(), credential);
        } catch (error: any) {
            const code = error?.code || '';
            console.error('[GoogleLogin] Error:', code, error?.message);
            if (code !== 'SIGN_IN_CANCELLED') {
                setErrorMsg(getAuthErrorMessage(code) || error?.message || 'Google sign-in failed.');
            }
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
                    colors={['rgba(0, 120, 255, 0.3)', 'rgba(0, 80, 200, 0.1)', 'transparent']}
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
                        <Text style={styles.title}>Hi There!</Text>
                        <Text style={styles.subtitle}>Please enter required details.</Text>
                    </Animated.View>

                    {/* Social Buttons */}
                    <Animated.View
                        style={[
                            styles.socialRow,
                            { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                        ]}
                    >
                        <GradientButton
                            title="Continue with Google"
                            variant="social"
                            icon={<Ionicons name="logo-google" size={20} color="#fff" />}
                            onPress={handleGoogleLogin}
                            loading={loading}
                        />
                    </Animated.View>

                    {/* Divider */}
                    <Divider />

                    {/* Form */}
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
                            leftIcon="mail-outline"
                            value={email}
                            onChangeText={setEmail}
                        />
                        <GlassInput
                            placeholder="Password"
                            secureTextEntry
                            leftIcon="lock-closed-outline"
                            value={password}
                            onChangeText={setPassword}
                        />
                    </Animated.View>

                    {/* Forgot Password */}
                    <Animated.View
                        style={[styles.forgotWrap, { opacity: fadeAnim }]}
                    >
                        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                            <Text style={styles.forgotText}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Error Banner */}
                    {!!errorMsg && (
                        <Animated.View style={[styles.errorBanner, { opacity: fadeAnim }]}>
                            <Ionicons name="alert-circle" size={18} color="#FF5252" style={{ marginTop: 1 }} />
                            <Text style={styles.errorText}>{errorMsg}</Text>
                            <TouchableOpacity
                                onPress={() => setErrorMsg('')}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                style={styles.errorClose}
                            >
                                <Ionicons name="close" size={18} color="rgba(255,82,82,0.8)" />
                            </TouchableOpacity>
                        </Animated.View>
                    )}

                    {/* Login Button */}
                    <Animated.View
                        style={[
                            styles.btnWrap,
                            { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                        ]}
                    >
                        <GradientButton
                            title="Log In"
                            variant="primary"
                            loading={loading}
                            onPress={handleLogin}
                        />
                    </Animated.View>

                    {/* DEV: Quick-fill test credentials */}
                    {__DEV__ && (
                        <TouchableOpacity
                            style={styles.devFill}
                            onPress={() => {
                                setEmail('venkateswara.23bce9443@vitapstudent.ac.in');
                                setPassword('venkey@123');
                                setErrorMsg('');
                            }}
                        >
                            <Text style={styles.devFillText}>🧪 Fill test credentials</Text>
                        </TouchableOpacity>
                    )}

                    {/* Sign Up link */}
                    <Animated.View style={[styles.signupLink, { opacity: fadeAnim }]}>
                        <Text style={styles.signupText}>Create an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                            <Text style={styles.signupBold}>Sign Up</Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Terms */}
                    <Animated.View style={[styles.terms, { opacity: fadeAnim }]}>
                        <TouchableOpacity>
                            <Text style={styles.termsLink}>Terms of Service</Text>
                        </TouchableOpacity>
                        <Text style={styles.termsSep}> | </Text>
                        <TouchableOpacity>
                            <Text style={styles.termsLink}>Privacy Policy</Text>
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
    logoWrap: {
        marginBottom: Spacing.lg,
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
    },
    subtitle: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
    socialRow: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.sm,
    },
    formWrap: {
        marginBottom: Spacing.xs,
    },
    forgotWrap: {
        alignItems: 'flex-end',
        marginBottom: Spacing.lg,
    },
    forgotText: {
        color: Colors.primaryStart,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: 'rgba(255, 82, 82, 0.12)',
        borderWidth: 1,
        borderColor: 'rgba(255, 82, 82, 0.35)',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginBottom: Spacing.md,
        gap: 10,
    },
    errorText: {
        flex: 1,
        color: '#FF5252',
        fontSize: FontSizes.sm,
        lineHeight: 20,
    },
    errorClose: {
        marginLeft: 4,
    },
    btnWrap: {
        marginBottom: Spacing.lg,
    },
    signupLink: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: Spacing.xxl,
    },
    signupText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
    signupBold: {
        color: Colors.textPrimary,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        textDecorationLine: 'underline',
    },
    terms: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 'auto',
    },
    termsLink: {
        color: Colors.textLink,
        fontSize: FontSizes.xs,
        textDecorationLine: 'underline',
    },
    termsSep: {
        color: Colors.textMuted,
        fontSize: FontSizes.xs,
    },
    devFill: {
        alignSelf: 'center',
        marginBottom: Spacing.sm,
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: 'rgba(255,200,0,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255,200,0,0.2)',
    },
    devFillText: {
        color: 'rgba(255,200,0,0.7)',
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.medium,
    },
});
