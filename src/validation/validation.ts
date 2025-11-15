import { ReminderTypeSchema, Reminder } from "../models/reminder";
import { buildUserSchema, User } from "../models/user";

export const Validation = {
    validateReminder: (data: any): Reminder => {
        return ReminderTypeSchema.parse(data);
    },

    validateUser: (data: any): User => {
        return buildUserSchema().parse(data);
    }
}
