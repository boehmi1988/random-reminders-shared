import { Reminder, ReminderTypeSchema } from "../models/reminder";
import { User, UserTypeSchema } from "../models/user";
import {
    BugReportSubmission,
    BugReportSubmissionSchema,
} from "../models/bugReport";
import { REMINDER_INTERVALS } from "../constants/intervals";

export interface ValidationResult<T> {
    value?: T;
    errors?: Record<string, string[]>;
}

const getReminderMinutesPerDay = (reminder: Partial<Reminder>) => {
    if (!reminder.timeRange?.from || !reminder.timeRange?.to) {
        throw new Error('Reminder timeRange is required');
    }

    const [fromHours, fromMinutes] = reminder.timeRange.from.split(':').map(Number);
    const [toHours, toMinutes] = reminder.timeRange.to.split(':').map(Number);

    return toHours * 60 + toMinutes - (fromHours * 60 + fromMinutes);
};

const getNormalizedReminderDaysPerInterval = (reminder: Partial<Reminder>) => {
    const weekdayCount = reminder.weekdays?.length ?? 0;

    switch (reminder.interval) {
        case REMINDER_INTERVALS.daily:
            return 1;
        case REMINDER_INTERVALS.weekly:
            return weekdayCount;
        case REMINDER_INTERVALS.monthly:
            return (30 / 7) * weekdayCount;
        case REMINDER_INTERVALS.yearly:
            return (365 / 7) * weekdayCount;
        default:
            throw new Error(`Unknown interval: ${reminder.interval}`);
    }
};

export const Validation = {
    validateReminder(data: unknown): ValidationResult<Reminder> {
        try {
            const parsed = ReminderTypeSchema.parse(data);
            return { value: parsed as Reminder };
        } catch (err: any) {
            // ZodError hat flatten()
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors as Record<string, string[]> };
            }

            // Fallback, falls etwas Unerwartetes passiert
            return { errors: { _root: ["Unknown validation error"] } };
        }
    },

    validateUser(data: unknown): ValidationResult<User> {
        try {
            const parsed = UserTypeSchema.parse(data);
            return { value: parsed as User };
        } catch (err: any) {
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors as Record<string, string[]> };
            }

            return { errors: { _root: ["Unknown validation error"] } };
        }
    },

    validateBugReportSubmission(data: unknown): ValidationResult<BugReportSubmission> {
        try {
            const parsed = BugReportSubmissionSchema.parse(data);
            return { value: parsed as BugReportSubmission };
        } catch (err: any) {
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors as Record<string, string[]> };
            }

            return { errors: { _root: ["Unknown validation error"] } };
        }
    }
,

    getReminderRepetitionsUpperLimit: (reminder: Partial<Reminder>) => {
        return 24;
    },

    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, utcOffsetMinutes: number) => {
        try {
            if ((reminder.timesPerInterval ?? 0) <= 0) {
                throw new Error('Reminder timesPerInterval is required');
            }

            const minutesPerDay = getReminderMinutesPerDay(reminder);
            const normalizedReminderDaysPerInterval =
                getNormalizedReminderDaysPerInterval(reminder);
            const normalizedUpperLimit =
                minutesPerDay *
                normalizedReminderDaysPerInterval /
                reminder.timesPerInterval;

            return Math.ceil(normalizedUpperLimit * 0.9 / 5) * 5
        } catch (error) {
            return 60; // 1 hour
        }
    }
}
