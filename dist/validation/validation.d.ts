import { Reminder } from "../models/reminder";
import { User } from "../models/user";
import { BugReportSubmission } from "../models/bugReport";
export interface ValidationResult<T> {
    value?: T;
    errors?: Record<string, string[]>;
}
export declare const Validation: {
    validateReminder(data: unknown): ValidationResult<Reminder>;
    validateUser(data: unknown): ValidationResult<User>;
    validateBugReportSubmission(data: unknown): ValidationResult<BugReportSubmission>;
    getReminderRepetitionsUpperLimit: (reminder: Partial<Reminder>) => number;
    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, utcOffsetMinutes: number, useWallClock?: boolean) => number;
};
