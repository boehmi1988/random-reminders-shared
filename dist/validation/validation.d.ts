import { Reminder } from "../models/reminder";
import { User } from "../models/user";
export declare const Validation: {
    validateReminder: (data: any) => Reminder;
    validateUser: (data: any) => User;
    getReminderRepetitionsUpperLimit: (reminder: Partial<Reminder>) => number;
    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, user: Partial<User>) => number;
};
