"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validation = void 0;
const reminder_1 = require("../models/reminder");
const user_1 = require("../models/user");
exports.Validation = {
    validateReminder: (data) => {
        return (0, reminder_1.buildReminderSchema)().parse(data);
    },
    validateUser: (data) => {
        return (0, user_1.buildUserSchema)().parse(data);
    }
};
