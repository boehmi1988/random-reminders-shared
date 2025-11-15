"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validation = void 0;
const reminder_1 = require("../models/reminder");
const user_1 = require("../models/user");
exports.Validation = {
    validateReminder: (data) => {
        return reminder_1.ReminderTypeSchema.parse(data);
    },
    validateUser: (data) => {
        return (0, user_1.buildUserSchema)().parse(data);
    }
};
