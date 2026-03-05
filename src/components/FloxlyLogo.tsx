import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, FontWeights, Spacing } from '../constants/theme';

interface Props {
    size?: 'sm' | 'md' | 'lg';
}

export default function FloxlyLogo({ size = 'md' }: Props) {
    const iconSize = size === 'sm' ? 22 : size === 'md' ? 28 : 36;
    const fontSize = size === 'sm' ? FontSizes.lg : size === 'md' ? FontSizes.xl : FontSizes.xxl;

    return (
        <View style={styles.container}>
            <View style={styles.iconWrap}>
                <Ionicons name="radio-outline" size={iconSize} color={Colors.primaryStart} />
            </View>
            <Text style={[styles.text, { fontSize }]}>Floxly</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    iconWrap: {
        transform: [{ rotate: '-15deg' }],
    },
    text: {
        color: Colors.textPrimary,
        fontWeight: FontWeights.bold,
        letterSpacing: 0.5,
    },
});
