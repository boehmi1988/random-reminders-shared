import { z } from 'zod';
import { _ } from 'svelte-i18n';
import { get } from 'svelte/store';
import { REMINDER_COLORS } from '../constants/colors';
import { REMINDER_WEEKDAYS } from '../constants/weekdays';
import { REMINDER_INTERVALS } from '../constants/intervals';

const t = get(_);

export const ReminderTypeSchema = z.object({
    id: z.string().optional().nullable(),
    title: z.string(),
    color: z.enum(REMINDER_COLORS),
    isListType: z.boolean(),
    items: z.array(z.string()).optional(),
    interval: z.enum(REMINDER_INTERVALS),
    timesPerInterval: z.number().int(),
    weekdays: z.array(z.enum(REMINDER_WEEKDAYS)),
    timeRange: z.object({
        from: z.string(),
        to: z.string(),
    }),
    minTimeBetween: z.number().int(),
    notes: z.string().optional(),
    isActive: z.boolean(),
    notificationsScheduledAt: z.array(z.union([z.number().int(), z.date()])).optional().nullable().default([]),
    notificationScheduledAt: z.union([z.number().int(), z.date()]).optional().nullable(),
    addedToScheduleAt: z.union([z.number().int(), z.date()]).optional().nullable(),
    scheduleIndex: z.number().int().optional(),
    scheduleNextReminders: z.boolean().optional(),
    errors: z.array(z.array(z.string())).optional(),
    userId: z.string().optional(),
}).extend({
    title: z
        .string()
        .min(3, {message: t('errors.reminder.min_length', {values: {n: 3}})}),
    items: z.array(z.string().min(3, {message: t('errors.reminder.min_length', {values: {n: 3}})})).optional(),
    weekdays: z
        .array(z.enum(REMINDER_WEEKDAYS))
        .min(1, {message: t('errors.reminder.weekday.required')}),
    timeRange: z.object({
        from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.reminder.invalidTime'),
        }),
        to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.reminder.invalidTime'),
        }),
    }),
}).refine(
    (data) => {
        if (data.isListType) {
            return Array.isArray(data.items) && data.items.length > 0;
        }
        return true;
    },
    {
        message: t('errors.reminder.items.required'),
        path: ['items'],
    }
);

export type Reminder = z.infer<typeof ReminderTypeSchema>;
