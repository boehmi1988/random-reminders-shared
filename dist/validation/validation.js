"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validation = void 0;
const reminder_1 = require("../models/reminder");
const user_1 = require("../models/user");
const reminder_2 = require("../helpers/reminder");
exports.Validation = {
    validateReminder: (data) => {
        return reminder_1.ReminderTypeSchema.parse(data);
    },
    validateUser: (data) => {
        return (0, user_1.buildUserSchema)().parse(data);
    },
    getReminderRepetitionsUpperLimit: (reminder) => {
        return 24;
    },
    getReminderMinTimeBetweenUpperLimit: (reminder, user) => {
        // 90% of average minutes between notifications, rounded to next full 5
        return Math.ceil((0, reminder_2.getAverageMinutesBetweenNotifications)(reminder, user, false) * 0.9 / 5) * 5;
    }
};
