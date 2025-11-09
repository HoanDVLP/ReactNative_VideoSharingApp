/**
 * App Colors - Design System
 * Màu sắc theo thiết kế UI
 */

export const AppColors = {
    // Primary colors
    primary: {
        main: '#FF2D55', // Pink primary
        light: '#FF6B8A',
        dark: '#E61E4D',
    },

    // Secondary colors
    secondary: {
        blue: '#4A9DFF',
        purple: '#A855F7',
        yellow: '#FFC107',
        green: '#10B981',
        orange: '#FF9500',
    },

    // Neutral colors
    neutral: {
        white: '#FFFFFF',
        black: '#000000',
        gray50: '#F9FAFB',
        gray100: '#F3F4F6',
        gray200: '#E5E7EB',
        gray300: '#D1D5DB',
        gray400: '#9CA3AF',
        gray500: '#6B7280',
        gray600: '#4B5563',
        gray700: '#374151',
        gray800: '#1F2937',
        gray900: '#111827',
    },

    // Semantic colors
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Social media
    facebook: '#1877F2',
    twitter: '#1DA1F2',
    instagram: '#E4405F',

    // Theme specific
    light: {
        background: '#FFFFFF',
        surface: '#F9FAFB',
        text: {
            primary: '#111827',
            secondary: '#6B7280',
            tertiary: '#9CA3AF',
        },
        border: '#E5E7EB',
    },

    dark: {
        background: '#000000',
        surface: '#1F2937',
        text: {
            primary: '#F9FAFB',
            secondary: '#D1D5DB',
            tertiary: '#9CA3AF',
        },
        border: '#374151',
    },
};

/**
 * Typography - Font styles
 */
export const Typography = {
    fontFamily: {
        regular: 'System',
        medium: 'System',
        semiBold: 'System',
        bold: 'System',
    },

    fontSize: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
    },

    lineHeight: {
        xs: 16,
        sm: 20,
        base: 24,
        lg: 28,
        xl: 32,
        '2xl': 36,
        '3xl': 42,
        '4xl': 48,
    },

    fontWeight: {
        regular: '400' as const,
        medium: '500' as const,
        semiBold: '600' as const,
        bold: '700' as const,
    },
};

/**
 * Spacing - Layout spacing
 */
export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
};

/**
 * Border Radius
 */
export const BorderRadius = {
    none: 0,
    sm: 4,
    base: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
};

/**
 * Shadows
 */
export const Shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    base: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
};

/**
 * Animation durations
 */
export const Animation = {
    fast: 150,
    normal: 250,
    slow: 350,
};
