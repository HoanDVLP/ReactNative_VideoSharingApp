/**
 * StoryCircle Component
 * Circle avatar cho stories
 */

import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { type Story } from '@/src/types';
import { Avatar } from '../common';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

interface StoryCircleProps {
    story: Story;
    onPress?: () => void;
}

export const StoryCircle: React.FC<StoryCircleProps> = ({ story, onPress }) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Avatar
                uri={story.user.avatar}
                size="lg"
                showBorder={!story.isViewed}
                borderColor={
                    story.isViewed
                        ? AppColors.neutral.gray300
                        : AppColors.primary.main
                }
            />
            <Text style={styles.username} numberOfLines={1}>
                {story.user.username}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        width: 70,
        marginRight: Spacing.md,
    },
    username: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray700,
        marginTop: Spacing.xs,
        textAlign: 'center',
    },
});
