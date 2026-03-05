// Floxly Design System — Dark Glassmorphism Theme
export const Colors = {
    // Primary gradient (cyan ↔ blue)
    primary: '#00D4FF',
    primaryStart: '#00D4FF',
    primaryEnd: '#0066FF',

    // Background
    bgDark: '#0A0E1A',
    bgCard: 'rgba(20, 30, 60, 0.55)',
    bgCardBorder: 'rgba(255, 255, 255, 0.08)',
    bgInput: 'rgba(30, 40, 70, 0.65)',
    bgInputBorder: 'rgba(255, 255, 255, 0.12)',

    // Text
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.65)',
    textMuted: 'rgba(255, 255, 255, 0.4)',
    textLink: '#00D4FF',

    // Social buttons
    socialBg: 'rgba(40, 50, 80, 0.7)',
    socialBorder: 'rgba(255, 255, 255, 0.1)',

    // States
    success: '#00E676',
    error: '#FF5252',
    warning: '#FFD740',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.25)',
};

export const Gradients = {
    primary: ['#00D4FF', '#0066FF'] as const,
    background: ['#0B1024', '#0E1A3A', '#091028'] as const,
    backgroundAlt: ['#061020', '#0C1A38', '#0A1230'] as const,
    card: ['rgba(20, 30, 60, 0.6)', 'rgba(15, 22, 48, 0.8)'] as const,
    button: ['#00D4FF', '#0088FF', '#0055EE'] as const,
    buttonHover: ['#33DDFF', '#3399FF'] as const,
    glow: ['rgba(0, 212, 255, 0.3)', 'rgba(0, 102, 255, 0.1)', 'transparent'] as const,
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const FontSizes = {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 22,
    xxl: 28,
    xxxl: 36,
    hero: 42,
};

export const FontWeights = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
};

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
};

export const Shadows = {
    glow: {
        shadowColor: '#00D4FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    button: {
        shadowColor: '#00AAFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },
};
