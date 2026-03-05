import React, { useState } from 'react';
import {
    View,
    TextInput as RNTextInput,
    Text,
    StyleSheet,
    TextInputProps,
    ViewStyle,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, FontSizes, Spacing } from '../constants/theme';

interface Props extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
    leftIcon?: keyof typeof Ionicons.glyphMap;
}

export default function GlassInput({ label, error, containerStyle, style, leftIcon, secureTextEntry, ...props }: Props) {
    const [focused, setFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = secureTextEntry === true;

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[styles.inputWrap, focused && styles.inputFocused, error ? styles.inputError : null]}>
                {leftIcon && (
                    <Ionicons
                        name={leftIcon}
                        size={20}
                        color={focused ? Colors.primaryStart : Colors.textMuted}
                        style={styles.leftIcon}
                    />
                )}
                <RNTextInput
                    placeholderTextColor={Colors.textMuted}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={[styles.input, leftIcon ? styles.inputWithIcon : null, isPassword ? styles.inputWithRightIcon : null, style]}
                    secureTextEntry={isPassword && !showPassword}
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity
                        onPress={() => setShowPassword(v => !v)}
                        style={styles.eyeBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Ionicons
                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                            size={20}
                            color={Colors.textMuted}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        marginBottom: Spacing.md,
    },
    label: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
        marginBottom: Spacing.xs,
        marginLeft: Spacing.xs,
    },
    inputWrap: {
        backgroundColor: Colors.bgInput,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.bgInputBorder,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputFocused: {
        borderColor: Colors.primaryStart,
    },
    inputError: {
        borderColor: Colors.error,
    },
    leftIcon: {
        paddingLeft: Spacing.md,
    },
    eyeBtn: {
        paddingRight: Spacing.md,
        paddingLeft: Spacing.xs,
    },
    input: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSizes.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        height: 52,
    },
    inputWithIcon: {
        paddingLeft: Spacing.sm,
    },
    inputWithRightIcon: {
        paddingRight: 0,
    },
    errorText: {
        color: Colors.error,
        fontSize: FontSizes.xs,
        marginTop: Spacing.xs,
        marginLeft: Spacing.xs,
    },
});
