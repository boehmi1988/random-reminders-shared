import { buildReminderSchema } from "../models/reminder";
import { buildUserSchema } from "../models/user";
export const Validation = {
    validateReminder: (data) => {
        return buildReminderSchema().parse(data);
    },
    validateUser: (data) => {
        return buildUserSchema().parse(data);
    }
};
