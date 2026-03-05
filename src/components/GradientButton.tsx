import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ViewStyle,
    TextStyle,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients, BorderRadius, FontSizes, FontWeights, Spacing, Shadows } from '../constants/theme';

interface Props {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'social';
    icon?: React.ReactNode;
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export default function GradientButton({
    title,
    onPress,
    variant = 'primary',
    icon,
    loading = false,
    disabled = false,
    style,
    textStyle,
}: Props) {
    if (variant === 'primary') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
                style={[styles.wrapper, style]}
            >
                <LinearGradient
                    colors={[...Gradients.button]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={[styles.primaryBtn, disabled && styles.disabled]}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            {icon && icon}
                            <Text style={[styles.primaryText, textStyle]}>{title}</Text>
                        </>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    if (variant === 'social') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.7}
                style={[styles.socialBtn, style]}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.textPrimary} />
                ) : (
                    <>
                        {icon && icon}
                        <Text style={[styles.socialText, textStyle]}>{title}</Text>
                    </>
                )}
            </TouchableOpacity>
        );
    }

    if (variant === 'outline') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.7}
                style={[styles.outlineBtn, style]}
            >
                {icon && icon}
                <Text style={[styles.outlineText, textStyle]}>{title}</Text>
            </TouchableOpacity>
        );
    }

    // Secondary
    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
            style={[styles.secondaryBtn, disabled && styles.disabled, style]}
        >
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <>
                    {icon && icon}
                    <Text style={[styles.secondaryText, textStyle]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
    },
    primaryBtn: {
        height: 56,
        borderRadius: BorderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
        ...Shadows.button,
    },
    primaryText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
    },
    socialBtn: {
        height: 52,
        borderRadius: BorderRadius.xl,
        backgroundColor: Colors.socialBg,
        borderWidth: 1,
        borderColor: Colors.socialBorder,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        flex: 1,
    },
    socialText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
    },
    outlineBtn: {
        height: 52,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.bgInputBorder,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.lg,
    },
    outlineText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    secondaryBtn: {
        height: 56,
        borderRadius: BorderRadius.xl,
        backgroundColor: Colors.bgInput,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    secondaryText: {
        color: Colors.textPrimary,
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.semibold,
    },
    disabled: {
        opacity: 0.5,
    },
});
