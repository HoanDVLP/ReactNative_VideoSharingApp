/**
 * Categories Screen
 * Browse videos by category
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, BorderRadius } from '@/src/constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

interface Category {
    id: string;
    name: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    gradient: string[];
}

const categories: Category[] = [
    {
        id: 'sports',
        name: 'Sports',
        icon: 'basketball',
        color: '#FF6B35',
        gradient: ['#FF6B35', '#FF8C42'],
    },
    {
        id: 'music',
        name: 'Music',
        icon: 'musical-notes',
        color: '#9D4EDD',
        gradient: ['#9D4EDD', '#C77DFF'],
    },
    {
        id: 'gaming',
        name: 'Gaming',
        icon: 'game-controller',
        color: '#06FFA5',
        gradient: ['#06FFA5', '#00D9FF'],
    },
    {
        id: 'food',
        name: 'Food',
        icon: 'restaurant',
        color: '#FF006E',
        gradient: ['#FF006E', '#FF4D8F'],
    },
    {
        id: 'travel',
        name: 'Travel',
        icon: 'airplane',
        color: '#3A86FF',
        gradient: ['#3A86FF', '#5B9FFF'],
    },
    {
        id: 'fitness',
        name: 'Fitness',
        icon: 'barbell',
        color: '#06FFA5',
        gradient: ['#06FFA5', '#4FFFB0'],
    },
    {
        id: 'fashion',
        name: 'Fashion',
        icon: 'shirt',
        color: '#FF006E',
        gradient: ['#FF006E', '#C9184A'],
    },
    {
        id: 'beauty',
        name: 'Beauty',
        icon: 'sparkles',
        color: '#FF5EBB',
        gradient: ['#FF5EBB', '#FFA5D8'],
    },
    {
        id: 'comedy',
        name: 'Comedy',
        icon: 'happy',
        color: '#FFB700',
        gradient: ['#FFB700', '#FFC93C'],
    },
    {
        id: 'education',
        name: 'Education',
        icon: 'book',
        color: '#4361EE',
        gradient: ['#4361EE', '#7189FF'],
    },
    {
        id: 'pets',
        name: 'Pets & Animals',
        icon: 'paw',
        color: '#FF9F1C',
        gradient: ['#FF9F1C', '#FFBF69'],
    },
    {
        id: 'art',
        name: 'Art & Design',
        icon: 'color-palette',
        color: '#9D4EDD',
        gradient: ['#9D4EDD', '#C77DFF'],
    },
    {
        id: 'tech',
        name: 'Technology',
        icon: 'hardware-chip',
        color: '#00B4D8',
        gradient: ['#00B4D8', '#48CAE4'],
    },
    {
        id: 'lifestyle',
        name: 'Lifestyle',
        icon: 'home',
        color: '#06FFA5',
        gradient: ['#06FFA5', '#4FFFB0'],
    },
    {
        id: 'nature',
        name: 'Nature',
        icon: 'leaf',
        color: '#38B000',
        gradient: ['#38B000', '#70E000'],
    },
    {
        id: 'dance',
        name: 'Dance',
        icon: 'body',
        color: '#FF006E',
        gradient: ['#FF006E', '#FF4D8F'],
    },
];

export default function CategoriesScreen() {
    const router = useRouter();

    const handleCategoryPress = (category: Category) => {
        router.push({
            pathname: '/category/[slug]',
            params: { slug: category.id, name: category.name },
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Browse Categories</Text>
                <Text style={styles.subtitle}>Discover videos by topic</Text>
            </View>

            {/* Categories Grid */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.grid}
                showsVerticalScrollIndicator={false}
            >
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category.id}
                        style={[
                            styles.categoryCard,
                            { backgroundColor: category.color + '15' },
                        ]}
                        onPress={() => handleCategoryPress(category)}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.iconContainer,
                                { backgroundColor: category.color },
                            ]}
                        >
                            <Ionicons
                                name={category.icon}
                                size={32}
                                color="#fff"
                            />
                        </View>
                        <Text style={styles.categoryName}>{category.name}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: Spacing.lg,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#000',
        marginBottom: Spacing.xs,
    },
    subtitle: {
        fontSize: 15,
        color: '#666',
    },
    scrollView: {
        flex: 1,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: Spacing.md,
    },
    categoryCard: {
        width: CARD_WIDTH,
        aspectRatio: 1,
        margin: Spacing.xs,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    categoryName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#000',
        textAlign: 'center',
    },
});
