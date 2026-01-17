// src/constants/colors.ts
export const REMINDER_COLORS = {
    red: 'red',
    orange: 'orange',
    yellow: 'yellow',
    green: 'green',
    blue: 'blue',
    purple: 'purple',
    pink: 'pink',
    teal: 'teal',
    indigo: 'indigo',
    amber: 'amber',
    fuchsia: 'fuchsia',
    lime: 'lime',
} as const;

export type ReminderColor = {
    [key in keyof typeof REMINDER_COLORS]: {
        light: string;
        hexLight: string;
        dark: string;
        hexDark: string;
        base: string;
    };
};

export let cardReminderColors: ReminderColor = {
    amber: {
        light: 'from-amber-100',
        hexLight: '#fef3c7',
        dark: 'to-amber-200',
        hexDark: '#fde68a',
        base: 'bg-amber-400',
    },
    blue: {
        light: 'from-blue-100',
        hexLight: '#dbeafe',
        dark: 'to-blue-200',
        hexDark: '#bfdbfe',
        base: 'bg-blue-400',
    },
    purple: {
        light: 'from-purple-100',
        hexLight: '#f3e8ff',
        dark: 'to-purple-200',
        hexDark: '#e9d5ff',
        base: 'bg-purple-400',
    },
    fuchsia: {
        light: 'from-fuchsia-100',
        hexLight: '#fae8ff',
        dark: 'to-fuchsia-200',
        hexDark: '#f5d0fe',
        base: 'bg-fuchsia-400',
    },
    pink: {
        light: 'from-pink-100',
        hexLight: '#fce7f3',
        dark: 'to-pink-200',
        hexDark: '#fbcfe8',
        base: 'bg-pink-400',
    },
    red: {
        light: 'from-red-100',
        hexLight: '#fee2e2',
        dark: 'to-red-200',
        hexDark: '#fecaca',
        base: 'bg-red-400',
    },
    teal: {
        light: 'from-teal-100',
        hexLight: '#ccfbf1',
        dark: 'to-teal-200',
        hexDark: '#99f6e4',
        base: 'bg-teal-400',
    },
    indigo: {
        light: 'from-indigo-100',
        hexLight: '#e0e7ff',
        dark: 'to-indigo-200',
        hexDark: '#c7d2fe',
        base: 'bg-indigo-400',
    },
    orange: {
        light: 'from-orange-100',
        hexLight: '#ffedd5',
        dark: 'to-orange-200',
        hexDark: '#fed7aa',
        base: 'bg-orange-400',
    },
    yellow: {
        light: 'from-yellow-100',
        hexLight: '#fef9c3',
        dark: 'to-yellow-200',
        hexDark: '#fef08a',
        base: 'bg-yellow-400',
    },
    green: {
        light: 'from-green-100',
        hexLight: '#dcfce7',
        dark: 'to-green-200',
        hexDark: '#bbf7d0',
        base: 'bg-green-400',
    },
    lime: {
        light: 'from-lime-100',
        hexLight: '#ecfccb',
        dark: 'to-lime-200',
        hexDark: '#d9f99d',
        base: 'bg-lime-400',
    },
};
