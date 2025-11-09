/**
 * Tab Layout
 * Bottom tabs navigation layout
 */

import { Tabs } from 'expo-router';
import React from 'react';
import { AppColors } from '@/src/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: AppColors.primary.main,
                headerShown: false,
                tabBarStyle: {
                    borderTopWidth: 1,
                    borderTopColor: AppColors.light.border,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => (
                        <Ionicons name="home-outline" size={24} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="explore"
                options={{
                    title: 'Search',
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="search-outline"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="upload"
                options={{
                    title: 'Upload',
                    tabBarIcon: () => (
                        <Ionicons
                            name="add-circle"
                            size={34}
                            color={AppColors.primary.main}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="friends"
                options={{
                    title: 'Friends',
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="people-outline"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="categories"
                options={{
                    href: null, // Hide from tab bar
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="person-outline"
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="notifications"
                options={{
                    href: null, // Hide from tab bar
                }}
            />
            <Tabs.Screen
                name="video-feed"
                options={{
                    href: null, // Hide from tab bar
                }}
            />
        </Tabs>
    );
}
