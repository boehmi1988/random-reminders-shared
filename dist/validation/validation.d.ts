import { Reminder } from "../models/reminder";
import { User } from "../models/user";
interface ValidationResult<T> {
    value?: T;
    errors?: Record<string, string[]>;
}
export declare const Validation: {
    validateReminder(data: unknown): ValidationResult<Reminder>;
    validateUser(data: unknown): ValidationResult<User>;
    getReminderRepetitionsUpperLimit: (reminder: Partial<Reminder>) => number;
    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, user: Partial<User>) => number;
};
export {};
