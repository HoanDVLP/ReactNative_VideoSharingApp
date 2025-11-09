/**
 * SocialShareToggle Component
 * Component toggle để chia sẻ lên các mạng xã hội
 */

import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

interface SocialPlatform {
    id: string;
    name: string;
    icon: string;
    enabled: boolean;
}

interface SocialShareToggleProps {
    platforms: SocialPlatform[];
    onToggle: (platformId: string) => void;
}

export const SocialShareToggle: React.FC<SocialShareToggleProps> = ({
    platforms,
    onToggle,
}) => {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>Also post on</Text>
            {platforms.map((platform) => (
                <View key={platform.id} style={styles.platformRow}>
                    <View style={styles.platformInfo}>
                        <Text style={styles.platformIcon}>{platform.icon}</Text>
                        <Text style={styles.platformName}>{platform.name}</Text>
                    </View>
                    <Switch
                        value={platform.enabled}
                        onValueChange={() => onToggle(platform.id)}
                        trackColor={{
                            false: AppColors.neutral.gray300,
                            true: AppColors.primary.light,
                        }}
                        thumbColor={
                            platform.enabled
                                ? AppColors.primary.main
                                : AppColors.light.background
                        }
                        ios_backgroundColor={AppColors.neutral.gray300}
                    />
                </View>
            ))}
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
    platformRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    platformInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    platformIcon: {
        fontSize: 20,
        marginRight: Spacing.base,
    },
    platformName: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
});
