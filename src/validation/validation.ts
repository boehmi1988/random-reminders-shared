import { Reminder, ReminderTypeSchema } from "../models/reminder";
import { buildUserSchema, User } from "../models/user";
import { getAverageMinutesBetweenNotifications } from '../helpers/reminder';

export const Validation = {
    validateReminder: (data: any): Reminder => {
        return ReminderTypeSchema.parse(data);
    },

    validateUser: (data: any): User => {
        return buildUserSchema().parse(data);
    },

    getReminderRepetitionsUpperLimit: (reminder: Partial<Reminder>) => {
        return 24;
    },

    getReminderMinTimeBetweenUpperLimit: (reminder: Partial<Reminder>, user: Partial<User>) => {
        // 90% of average minutes between notifications, rounded to next full 5
        return Math.ceil(getAverageMinutesBetweenNotifications(reminder, user, false) * 0.9 / 5) * 5
    }
}
