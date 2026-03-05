import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FontSizes, Spacing } from '../constants/theme';

type Variant = 'error' | 'success' | 'info' | 'warning';

interface AppAlertProps {
    message: string;
    variant?: Variant;
    onClose: () => void;
}

const CONFIG: Record<Variant, { icon: any; color: string; bg: string; border: string }> = {
    error: {
        icon: 'alert-circle',
        color: '#FF5252',
        bg: 'rgba(255, 82, 82, 0.12)',
        border: 'rgba(255, 82, 82, 0.35)',
    },
    success: {
        icon: 'checkmark-circle',
        color: '#00E676',
        bg: 'rgba(0, 230, 118, 0.10)',
        border: 'rgba(0, 230, 118, 0.30)',
    },
    info: {
        icon: 'information-circle',
        color: '#40C4FF',
        bg: 'rgba(64, 196, 255, 0.10)',
        border: 'rgba(64, 196, 255, 0.30)',
    },
    warning: {
        icon: 'warning',
        color: '#FFD740',
        bg: 'rgba(255, 215, 64, 0.10)',
        border: 'rgba(255, 215, 64, 0.30)',
    },
};

export default function AppAlert({ message, variant = 'error', onClose }: AppAlertProps) {
    if (!message) return null;

    const { icon, color, bg, border } = CONFIG[variant];

    return (
        <View style={[styles.banner, { backgroundColor: bg, borderColor: border }]}>
            <Ionicons name={icon} size={18} color={color} style={styles.icon} />
            <Text style={[styles.text, { color }]}>{message}</Text>
            <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={styles.closeBtn}
            >
                <Ionicons name="close" size={18} color={color} style={{ opacity: 0.7 }} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginBottom: Spacing.md,
        gap: 10,
    },
    icon: {
        marginTop: 1,
    },
    text: {
        flex: 1,
        fontSize: FontSizes.sm,
        lineHeight: 20,
    },
    closeBtn: {
        marginLeft: 4,
    },
});
