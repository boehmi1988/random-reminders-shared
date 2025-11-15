import { z } from 'zod';
import { _ } from 'svelte-i18n';
import { get } from 'svelte/store';
import { REMINDER_COLORS } from '../constants/colors';
import { REMINDER_WEEKDAYS } from '../constants/weekdays';
import { REMINDER_INTERVALS } from '../constants/intervals';

export const getMinutesPerInterval = (interval: string) => {
    switch (interval) {
        case REMINDER_INTERVALS.daily:
            return 24 * 60;
        case REMINDER_INTERVALS.weekly:
            return 7 * 24 * 60;
        case REMINDER_INTERVALS.monthly:
            return 30 * 24 * 60;
        case REMINDER_INTERVALS.yearly:
            return 365 * 24 * 60;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
};

const averageMinutesBetweenNotificationsFunctionSchema = z.function().output(z.number().int());

export const buildReminderSchema = () => {
    const t = get(_);

    const Base = z.object({
        id: z.string().optional().nullable(),
        title: z.string(),
        color: z.enum(REMINDER_COLORS),
        isListType: z.boolean(),
        items: z.array(z.string()).optional(),
        interval: z.enum(REMINDER_INTERVALS),
        timesPerInterval: z.number().int(),
        weekdays: z.array(z.enum(REMINDER_WEEKDAYS)),
        timeRange: z.object({from: z.string(), to: z.string()}),
        minTimeBetween: z.number().int(),
        notes: z.string().optional(),
        isActive: z.boolean(),
        notificationsScheduledAt: z.array(z.number().int()).optional().nullable().default([]),
        notificationScheduledAt: z.union([z.number().int(), z.date()]).optional().nullable(),
        addedToScheduleAt: z.union([z.number().int(), z.date()]).optional().nullable(),
        scheduleIndex: z.number().int().optional(),
        scheduleNextReminders: z.boolean().optional(),
        errors: z.array(z.string()).optional(),
        userId: z.string().optional(),
    })
        .extend({
            title: z.string().min(3, {message: t('errors.min_length', {values: {n: 3}})}),
            items: z.array(z.string().min(3, {message: t('errors.min_length', {values: {n: 3}})})).optional(),
            weekdays: z.array(z.enum(REMINDER_WEEKDAYS)).min(1, {message: t('errors.weekday.required')}),
            timeRange: z.object({
                from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {message: t('errors.invalidTime')}),
                to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {message: t('errors.invalidTime')}),
            }),
        })
        .refine(
            (data) => (data.isListType ? Array.isArray(data.items) && data.items.length > 0 : true),
            {message: t('errors.items.required'), path: ['items']}
        );

    return Base.transform((data) => {
        const getAverageMinutesBetweenNotifications = averageMinutesBetweenNotificationsFunctionSchema.implement(() => {
            const intervalMinutes = getMinutesPerInterval(data.interval);
            const times = Math.max(1, data.timesPerInterval ?? 1);
            return Math.floor(intervalMinutes / times);
        });

        return {
            ...data,
            getAverageMinutesBetweenNotifications,
        };
    });
};

export const ReminderTypeSchema = buildReminderSchema();
export type Reminder = z.output<typeof ReminderTypeSchema>;
