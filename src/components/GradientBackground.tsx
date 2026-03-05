import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gradients } from '../constants/theme';

interface Props {
    children: React.ReactNode;
    style?: ViewStyle;
    colors?: readonly [string, string, ...string[]];
}

export default function GradientBackground({ children, style, colors }: Props) {
    return (
        <LinearGradient
            colors={colors || Gradients.background}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
