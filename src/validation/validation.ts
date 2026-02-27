import { Reminder, ReminderTypeSchema } from "../models/reminder";
import { User, UserTypeSchema } from "../models/user";
import {
    BugReportSubmission,
    BugReportSubmissionSchema,
} from "../models/bugReport";
import { getAverageMinutesBetweenNotifications } from '../helpers/reminder';

export interface ValidationResult<T> {
    value?: T;
    errors?: Record<string, string[]>;
}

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

    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, utcOffsetMinutes: number, useWallClock: boolean = false) => {
        // 90% of average minutes between notifications, rounded to the next full 5
        try {
            return Math.ceil(getAverageMinutesBetweenNotifications(reminder, utcOffsetMinutes, false) * 0.9 / 5) * 5
        } catch (error) {
            // If we cannot calculate average minutes, return a safe default
            return 60; // 1 hour
        }
    }
}
