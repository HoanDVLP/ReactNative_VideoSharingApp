/**
 * HashtagInput Component
 * Component để thêm hashtags
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

interface HashtagInputProps {
    hashtags: string[];
    onHashtagsChange: (hashtags: string[]) => void;
}

export const HashtagInput: React.FC<HashtagInputProps> = ({
    hashtags,
    onHashtagsChange,
}) => {
    const [inputValue, setInputValue] = useState('');

    const addHashtag = () => {
        const trimmed = inputValue.trim();
        if (trimmed && !hashtags.includes(trimmed)) {
            onHashtagsChange([...hashtags, trimmed]);
            setInputValue('');
        }
    };

    const removeHashtag = (tag: string) => {
        onHashtagsChange(hashtags.filter((h) => h !== tag));
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Add hashtag</Text>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={inputValue}
                    onChangeText={setInputValue}
                    placeholder="Type hashtag..."
                    placeholderTextColor={AppColors.neutral.gray400}
                    onSubmitEditing={addHashtag}
                    returnKeyType="done"
                />
                {inputValue.trim() && (
                    <TouchableOpacity
                        onPress={addHashtag}
                        style={styles.addButton}
                    >
                        <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                )}
            </View>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.tagsContainer}
            >
                {hashtags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                        <TouchableOpacity
                            onPress={() => removeHashtag(tag)}
                            style={styles.removeButton}
                        >
                            <Text style={styles.removeButtonText}>×</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.base,
    },
    label: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray900,
        marginBottom: Spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: AppColors.neutral.gray50,
        borderRadius: 8,
        paddingHorizontal: Spacing.base,
        marginBottom: Spacing.sm,
    },
    input: {
        flex: 1,
        paddingVertical: Spacing.base,
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
    addButton: {
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.xs,
    },
    addButtonText: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.primary.main,
    },
    tagsContainer: {
        flexDirection: 'row',
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: AppColors.primary.light,
        borderRadius: 16,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.xs,
        marginRight: Spacing.xs,
    },
    tagText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
        marginRight: Spacing.xs,
    },
    removeButton: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: AppColors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeButtonText: {
        fontSize: 14,
        color: AppColors.light.background,
        fontWeight: Typography.fontWeight.bold,
    },
});
