import { z } from 'zod';
export declare const ReminderTypeSchema: z.ZodObject<{
    id: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    title: z.ZodString;
    color: z.ZodEnum<{
        readonly red: "red";
        readonly orange: "orange";
        readonly yellow: "yellow";
        readonly green: "green";
        readonly blue: "blue";
        readonly purple: "purple";
        readonly pink: "pink";
        readonly teal: "teal";
        readonly indigo: "indigo";
        readonly amber: "amber";
        readonly fuchsia: "fuchsia";
        readonly lime: "lime";
    }>;
    isListType: z.ZodBoolean;
    items: z.ZodOptional<z.ZodArray<z.ZodString>>;
    interval: z.ZodEnum<{
        daily: string;
        weekly: string;
        monthly: string;
        yearly: string;
    }>;
    timesPerInterval: z.ZodNumber;
    weekdays: z.ZodArray<z.ZodEnum<{
        readonly mon: "mon";
        readonly tue: "tue";
        readonly wed: "wed";
        readonly thu: "thu";
        readonly fri: "fri";
        readonly sat: "sat";
        readonly sun: "sun";
    }>>;
    timeRange: z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
    }, z.core.$strip>;
    minTimeBetween: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    isActive: z.ZodBoolean;
    notificationsScheduledAt: z.ZodDefault<z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodNumber>>>>;
    notificationScheduledAt: z.ZodNullable<z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodDate]>>>;
    addedToScheduleAt: z.ZodNullable<z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodDate]>>>;
    scheduleIndex: z.ZodOptional<z.ZodNumber>;
    scheduleNextReminders: z.ZodOptional<z.ZodBoolean>;
    errors: z.ZodOptional<z.ZodArray<z.ZodString>>;
    userId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type Reminder = z.infer<typeof ReminderTypeSchema>;
export declare const buildReminderSchema: () => z.ZodObject<{
    id: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    color: z.ZodEnum<{
        readonly red: "red";
        readonly orange: "orange";
        readonly yellow: "yellow";
        readonly green: "green";
        readonly blue: "blue";
        readonly purple: "purple";
        readonly pink: "pink";
        readonly teal: "teal";
        readonly indigo: "indigo";
        readonly amber: "amber";
        readonly fuchsia: "fuchsia";
        readonly lime: "lime";
    }>;
    isListType: z.ZodBoolean;
    interval: z.ZodEnum<{
        daily: string;
        weekly: string;
        monthly: string;
        yearly: string;
    }>;
    timesPerInterval: z.ZodNumber;
    minTimeBetween: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    isActive: z.ZodBoolean;
    notificationsScheduledAt: z.ZodDefault<z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodNumber>>>>;
    notificationScheduledAt: z.ZodNullable<z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodDate]>>>;
    addedToScheduleAt: z.ZodNullable<z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodDate]>>>;
    scheduleIndex: z.ZodOptional<z.ZodNumber>;
    scheduleNextReminders: z.ZodOptional<z.ZodBoolean>;
    errors: z.ZodOptional<z.ZodArray<z.ZodString>>;
    userId: z.ZodOptional<z.ZodString>;
    title: z.ZodString;
    items: z.ZodOptional<z.ZodArray<z.ZodString>>;
    weekdays: z.ZodArray<z.ZodEnum<{
        readonly mon: "mon";
        readonly tue: "tue";
        readonly wed: "wed";
        readonly thu: "thu";
        readonly fri: "fri";
        readonly sat: "sat";
        readonly sun: "sun";
    }>>;
    timeRange: z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const getMinutesPerInterval: (interval: string) => number;
export declare const getAverageMinutesBetweenNotifications: (reminder: Reminder) => number;
