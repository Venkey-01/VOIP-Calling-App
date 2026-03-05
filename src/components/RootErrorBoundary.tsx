import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

interface State { hasError: boolean; error: string; }

export class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false, error: '' };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error: (error?.message || '') + '\n\n' + (error?.stack || '') };
    }

    componentDidCatch(error: Error, info: any) {
        console.error('[RootErrorBoundary] Caught:', error?.message, info?.componentStack);
    }

    render(): React.ReactNode {
        if (this.state.hasError) {
            return (
                <View style={{ flex: 1, backgroundColor: '#0A0E1A', padding: 20, paddingTop: 60 }}>
                    <Text style={{ color: '#FF4444', fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
                        🚨 App Crash Detected
                    </Text>
                    <ScrollView style={{ backgroundColor: '#1A1F33', borderRadius: 8, padding: 12, flex: 1 }}>
                        <Text selectable style={{ color: '#FF9999', fontSize: 11, fontFamily: 'monospace' }}>
                            {this.state.error}
                        </Text>
                    </ScrollView>
                    <TouchableOpacity
                        onPress={() => this.setState({ hasError: false, error: '' })}
                        style={{ marginTop: 16, backgroundColor: '#6C63FF', padding: 12, borderRadius: 8, alignItems: 'center' }}
                    >
                        <Text style={{ color: 'white', fontWeight: 'bold' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        return this.props.children;
    }
}
