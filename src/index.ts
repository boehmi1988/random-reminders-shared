import { init } from 'svelte-i18n';

init({
    fallbackLocale: 'en',
});

export * from './helpers/reminder';
export * from './models/reminder';
export * from './models/user';
export * from './constants/intervals';
export * from './constants/colors';
export * from './constants/weekdays';
export * from './validation/validation';
