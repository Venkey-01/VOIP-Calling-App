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
import { CometChat } from '@cometchat/chat-sdk-react-native';
import { COMETCHAT_CONSTANTS } from '../services/cometChatConfig';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth, { getAuth, createUserWithEmailAndPassword, signInWithCredential, GoogleAuthProvider, signOut, sendEmailVerification } from '@react-native-firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from '@react-native-firebase/firestore';
import FloxlyLogo from '../components/FloxlyLogo';
import GradientButton from '../components/GradientButton';
import GlassInput from '../components/GlassInput';
import Divider from '../components/Divider';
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

export default function SignUpScreen({ navigation }: Props) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUp = useRef(new Animated.Value(60)).current;
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [alertMsg, setAlertMsg] = useState('');
    const [alertVariant, setAlertVariant] = useState<'error' | 'success' | 'info'>('error');

    const showError = (msg: string) => { setAlertVariant('error'); setAlertMsg(msg); };
    const showSuccess = (msg: string) => { setAlertVariant('success'); setAlertMsg(msg); };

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

    const handleSignUp = async () => {
        if (!email || !password) {
            showError('Please enter your email and password.');
            return;
        }
        if (password.length < 6) {
            showError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        setAlertMsg('');
        try {
            const userCredential = await createUserWithEmailAndPassword(getAuth(), email.trim().toLowerCase(), password);
            const user = userCredential.user;
            await sendEmailVerification(user);

            const name = user.displayName || email.split('@')[0];
            const avatar = `https://ui-avatars.com/api/?name=${name}&background=random`;

            const db = getFirestore();
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                email: user.email,
                name: name,
                avatar: avatar,
                createdAt: serverTimestamp(),
                status: 'online',
            });

            const cometChatUser = new CometChat.User(user.uid);
            cometChatUser.setName(name);
            cometChatUser.setAvatar(avatar);
            try {
                await CometChat.createUser(cometChatUser, COMETCHAT_CONSTANTS.AUTH_KEY);
            } catch (e: any) {
                console.error('CometChat User Creation Failed:', e);
            }

            showSuccess('Account created! A verification email was sent — check your inbox.');
            await signOut(getAuth());
            // AuthContext.onAuthStateChanged handles routing back to Auth Stack automatically
        } catch (error: any) {
            console.warn('[SignUp] Error:', (error as any)?.code, (error as any)?.message);
            const code = error?.code || '';
            if (code === 'auth/email-already-in-use') showError('This email is already registered. Try logging in.');
            else if (code === 'auth/weak-password') showError('Password is too weak. Use at least 6 characters.');
            else if (code === 'auth/invalid-email') showError('Please enter a valid email address.');
            else showError('Sign up failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setLoading(true);
        setAlertMsg('');
        try {
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            const idToken = (userInfo.data as any)?.idToken || (userInfo as any).idToken;
            if (!idToken) throw new Error('No ID token found');
            const credential = GoogleAuthProvider.credential(idToken);
            const userCredential = await signInWithCredential(getAuth(), credential);
            const user = userCredential.user;

            const name = user.displayName || user.email?.split('@')[0] || 'User';
            const avatar = user.photoURL || `https://ui-avatars.com/api/?name=${name}&background=random`;

            const db = getFirestore();
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid, email: user.email, name, avatar,
                createdAt: serverTimestamp(), status: 'online',
            }, { merge: true });

            const cometChatUser = new CometChat.User(user.uid);
            cometChatUser.setName(name);
            cometChatUser.setAvatar(avatar);
            try { await CometChat.createUser(cometChatUser, COMETCHAT_CONSTANTS.AUTH_KEY); } catch (e) { }
        } catch (error: any) {
            if (error?.code !== 'SIGN_IN_CANCELLED') showError('Google sign-in failed. Please try again.');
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
                    {/* Logo */}
                    <Animated.View style={[styles.logoWrap, { opacity: fadeAnim }]}>
                        <FloxlyLogo size="sm" />
                    </Animated.View>

                    {/* Title */}
                    <Animated.View
                        style={[
                            styles.titleWrap,
                            { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                        ]}
                    >
                        <Text style={styles.title}>Create an Account</Text>
                        <Text style={styles.subtitle}>
                            To create an account provide details verify email{'\n'}and set a password.
                        </Text>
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
                            onPress={handleGoogleSignUp}
                            loading={loading}
                        />
                    </Animated.View>

                    {/* Divider */}
                    <Divider />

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

                    {/* Alert Banner */}
                    <AppAlert
                        message={alertMsg}
                        variant={alertVariant}
                        onClose={() => setAlertMsg('')}
                    />

                    {/* Continue Button */}
                    <Animated.View
                        style={[
                            styles.btnWrap,
                            { opacity: fadeAnim, transform: [{ translateY: slideUp }] },
                        ]}
                    >
                        <GradientButton
                            title="Continue"
                            variant="primary"
                            loading={loading}
                            onPress={handleSignUp}
                        />
                    </Animated.View>

                    {/* Login link */}
                    <Animated.View style={[styles.loginLink, { opacity: fadeAnim }]}>
                        <Text style={styles.loginText}>Have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.loginBold}>Log In</Text>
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
        marginBottom: Spacing.xxl,
    },
    titleWrap: {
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
        lineHeight: 20,
    },
    socialRow: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.sm,
    },
    formWrap: {
        marginBottom: Spacing.sm,
    },
    btnWrap: {
        marginBottom: Spacing.lg,
    },
    loginLink: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: Spacing.xxl,
    },
    loginText: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },
    loginBold: {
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
});
