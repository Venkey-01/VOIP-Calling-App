import React, { Component } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/contexts/AuthContext';

// Simple Error Boundary to catch UI-level crashes
class ErrorBoundary extends Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: any) { console.error('[Fatal UI Error]', error.message); }
  render() {
    if (this.state.error) {
      return (
        <ScrollView style={{ flex: 1, backgroundColor: '#0A0E1A' }} contentContainerStyle={{ padding: 24, paddingTop: 60 }}>
          <Text style={{ color: '#FF5252', fontSize: 22, fontWeight: 'bold' }}>⚠️ Oops! Something went wrong.</Text>
          <Text style={{ color: '#fff', marginTop: 12, fontSize: 16 }}>{this.state.error.message}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 20, fontSize: 12 }}>Check your console for details.</Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  console.log('[App] Restoring full UI flow (experimental)...');
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar style="light" />
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0E1A' },
});
