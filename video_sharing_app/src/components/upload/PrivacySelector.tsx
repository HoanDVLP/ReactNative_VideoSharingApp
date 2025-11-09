/**
 * PrivacySelector Component
 * Component chọn quyền riêng tư (ai có thể xem)
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

interface PrivacySelectorProps {
    selectedOption: 'all' | 'friends' | 'private';
    onSelect: (option: 'all' | 'friends' | 'private') => void;
}

export const PrivacySelector: React.FC<PrivacySelectorProps> = ({
    selectedOption,
    onSelect,
}) => {
    const options = [
        { value: 'all', label: 'All', icon: '🌍' },
        { value: 'friends', label: 'Friends', icon: '👥' },
        { value: 'private', label: 'Only me', icon: '🔒' },
    ] as const;

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Who can watch</Text>
            <View style={styles.optionsContainer}>
                {options.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.option,
                            selectedOption === option.value &&
                                styles.optionSelected,
                        ]}
                        onPress={() => onSelect(option.value)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.optionIcon}>{option.icon}</Text>
                        <Text
                            style={[
                                styles.optionText,
                                selectedOption === option.value &&
                                    styles.optionTextSelected,
                            ]}
                        >
                            {option.label}
                        </Text>
                        {selectedOption === option.value && (
                            <View style={styles.checkmark}>
                                <Text style={styles.checkmarkText}>✓</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
    },
    label: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray900,
        marginBottom: Spacing.base,
    },
    optionsContainer: {
        backgroundColor: AppColors.neutral.gray50,
        borderRadius: 8,
        overflow: 'hidden',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.base,
        paddingHorizontal: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    optionSelected: {
        backgroundColor: AppColors.primary.light + '20',
    },
    optionIcon: {
        fontSize: 20,
        marginRight: Spacing.base,
    },
    optionText: {
        flex: 1,
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
    optionTextSelected: {
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.primary.main,
    },
    checkmark: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: AppColors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkmarkText: {
        color: AppColors.light.background,
        fontSize: 12,
        fontWeight: Typography.fontWeight.bold,
    },
});
