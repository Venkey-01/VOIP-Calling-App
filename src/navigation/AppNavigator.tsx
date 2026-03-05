import React from 'react';
import { View, ActivityIndicator, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import OnboardingScreen from '../screens/OnboardingScreen';
import SignUpScreen from '../screens/SignUpScreen';
import LoginScreen from '../screens/LoginScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import UsersScreen from '../screens/UsersScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CallScreen from '../screens/CallScreen';

import { useAuth } from '../contexts/AuthContext';
import { useIncomingCalls } from '../hooks/useIncomingCalls';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { Colors } from '../constants/theme';

export type RootStackParamList = {
    // Auth
    Onboarding: undefined;
    SignUp: undefined;
    Login: undefined;
    ForgotPassword: undefined;
    // App
    MainTabs: undefined;
    Users: undefined;
    Profile: undefined;
    Home: undefined;
    Call: {
        sessionId: string;
        callType: string;
        isIncoming?: boolean;
        callerName: string;
        callerAvatar: string;
    };
};

export type TabParamList = {
    Home: undefined;
    Users: undefined;
    Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// ─── Bottom Tab Navigator ────────────────────────────────────────────────────

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarActiveTintColor: '#00D4FF',
                tabBarInactiveTintColor: 'rgba(255,255,255,0.35)',
                tabBarLabelStyle: styles.tabLabel,
                tabBarIcon: ({ focused, color, size }) => {
                    let emoji = '🏠';
                    if (route.name === 'Home') emoji = '🏠';
                    else if (route.name === 'Users') emoji = '👥';
                    else emoji = '👤';

                    return (
                        <View style={focused ? styles.tabIconActive : undefined}>
                            <Text style={{ fontSize: 20 }}>{emoji}</Text>
                        </View>
                    );
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ tabBarLabel: 'Home' }}
            />
            <Tab.Screen
                name="Users"
                component={UsersScreen}
                options={{ tabBarLabel: 'People' }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ tabBarLabel: 'Profile' }}
            />
        </Tab.Navigator>
    );
}

// ─── App Stack (authenticated) ───────────────────────────────────────────────

function AppStack() {
    const { user, loading } = useAuth();
    useIncomingCalls();
    usePushNotifications(user);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#0A0E1A', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#00D4FF" />
            </View>
        );
    }

    console.log('[AppNavigator] Rendering Stack.Navigator, authenticated:', !!user);
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
                contentStyle: { backgroundColor: '#0A0E1A' },
            }}
        >
            {!user ? (
                // ── Auth screens ───────────────────────────────────────────
                <>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                    <Stack.Screen name="SignUp" component={SignUpScreen} />
                    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                </>
            ) : (
                // ── Authenticated screens ──────────────────────────────────
                <>
                    <Stack.Screen name="MainTabs" component={MainTabs} />
                    <Stack.Screen name="Call" component={CallScreen} />
                </>
            )}
        </Stack.Navigator>
    );
}

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <AppStack />
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: '#0B1228',
        borderTopWidth: 1,
        borderTopColor: 'rgba(0, 200, 255, 0.08)',
        paddingTop: 8,
        paddingBottom: 8,
        height: 68,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 2,
    },
    tabIconActive: {
        backgroundColor: 'rgba(0, 212, 255, 0.12)',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
});
