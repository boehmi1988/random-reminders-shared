import { Reminder, ReminderTypeSchema } from "../models/reminder";
import { User, UserTypeSchema } from "../models/user";
import {
    BugReportSubmission,
    BugReportSubmissionSchema,
} from "../models/bugReport";
import { getAverageMinutesBetweenNotifications, getWallClockMinTimeBetweenUpperLimit } from '../helpers/reminder';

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

    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, utcOffsetMinutes: number, useWallClock: boolean) => {
        // Conservative wall-clock cap:
        // - start with exact wall-clock maximum
        // - apply 90% safety factor
        // - round up to next full 5 minutes
        // - never exceed the exact wall-clock maximum
        try {
            let exactMax: number;
            if (useWallClock) {
                exactMax = getWallClockMinTimeBetweenUpperLimit(reminder, utcOffsetMinutes, false);
            } else {
                exactMax = getAverageMinutesBetweenNotifications(reminder, utcOffsetMinutes, false);
            }
            const candidate = Math.ceil(exactMax * 0.9 / 5) * 5;
            // Clamp to exactMax so the UI cap never advertises an impossible value.
            const cap = Math.min(exactMax, candidate);
            return Math.max(1, cap);
        } catch (error) {
            // If we cannot calculate average minutes, return a safe default
            return 60; // 1 hour
        }
    }
}
