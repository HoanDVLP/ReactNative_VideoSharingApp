/**
 * Central export for all types
 * Export tập trung cho tất cả types
 */

export * from './user.types';
export * from './video.types';

// Navigation types
export type RootStackParamList = {
    '(tabs)': undefined;
    'video/[id]': { id: string };
    'profile/[username]': { username: string };
    modal: undefined;
};

export type TabParamList = {
    index: undefined;
    explore: undefined;
    upload: undefined;
    notifications: undefined;
    profile: undefined;
};
