import { z } from 'zod';
import { REMINDER_COLORS } from '../constants/colors';
import { REMINDER_WEEKDAYS } from '../constants/weekdays';
import { REMINDER_INTERVALS } from '../constants/intervals';

export const ReminderTypeSchema = z.object({
    id: z.string().optional().nullable(),
    icon: z.string().min(1).max(1).optional().nullable(),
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
    errors: z.array(z.array(z.string())).optional(),
    notificationsScheduledAt: z.array(z.number().int()).optional().nullable().default([]),
}).extend({
    title: z
        .string()
        .min(3, {message: 'errors.reminder.min_length,3'}),
    items: z.array(z.string().min(3, {message: 'errors.reminder.min_length,3'})).optional(),
    weekdays: z
        .array(z.enum(REMINDER_WEEKDAYS))
        .min(1, 'errors.reminder.weekdays.required'),
    timeRange: z.object({
        from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: 'errors.reminder.invalidTime',
        }),
        to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: 'errors.reminder.invalidTime',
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
        message: 'errors.reminder.items.required',
        path: ['items'],
    }
);

export type Reminder = z.infer<typeof ReminderTypeSchema>;
