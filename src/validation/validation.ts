import { buildReminderSchema, Reminder } from "../models/reminder";
import { buildUserSchema, User } from "../models/user";

export const Validation = {
    validateReminder: (data: any): Reminder => {
        return buildReminderSchema().parse(data);
    },

    validateUser: (data: any): User => {
        return buildUserSchema().parse(data);
    }
}
