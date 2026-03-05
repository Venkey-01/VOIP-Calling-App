import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes, Spacing } from '../constants/theme';

interface Props {
    text?: string;
}

export default function Divider({ text = 'Or' }: Props) {
    return (
        <View style={styles.container}>
            <View style={styles.line} />
            <Text style={styles.text}>{text}</Text>
            <View style={styles.line} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginVertical: Spacing.md,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.bgInputBorder,
    },
    text: {
        color: Colors.textMuted,
        fontSize: FontSizes.sm,
        paddingHorizontal: Spacing.md,
    },
});
