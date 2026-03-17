"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validation = void 0;
const reminder_1 = require("../models/reminder");
const user_1 = require("../models/user");
const bugReport_1 = require("../models/bugReport");
const intervals_1 = require("../constants/intervals");
const getReminderMinutesPerDay = (reminder) => {
    if (!reminder.timeRange?.from || !reminder.timeRange?.to) {
        throw new Error('Reminder timeRange is required');
    }
    const [fromHours, fromMinutes] = reminder.timeRange.from.split(':').map(Number);
    const [toHours, toMinutes] = reminder.timeRange.to.split(':').map(Number);
    return toHours * 60 + toMinutes - (fromHours * 60 + fromMinutes);
};
const getNormalizedReminderDaysPerInterval = (reminder) => {
    const weekdayCount = reminder.weekdays?.length ?? 0;
    switch (reminder.interval) {
        case intervals_1.REMINDER_INTERVALS.daily:
            return 1;
        case intervals_1.REMINDER_INTERVALS.weekly:
            return weekdayCount;
        case intervals_1.REMINDER_INTERVALS.monthly:
            return (30 / 7) * weekdayCount;
        case intervals_1.REMINDER_INTERVALS.yearly:
            return (365 / 7) * weekdayCount;
        default:
            throw new Error(`Unknown interval: ${reminder.interval}`);
    }
};
exports.Validation = {
    validateReminder(data) {
        try {
            const parsed = reminder_1.ReminderTypeSchema.parse(data);
            return { value: parsed };
        }
        catch (err) {
            // ZodError hat flatten()
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors };
            }
            // Fallback, falls etwas Unerwartetes passiert
            return { errors: { _root: ["Unknown validation error"] } };
        }
    },
    validateUser(data) {
        try {
            const parsed = user_1.UserTypeSchema.parse(data);
            return { value: parsed };
        }
        catch (err) {
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors };
            }
            return { errors: { _root: ["Unknown validation error"] } };
        }
    },
    validateBugReportSubmission(data) {
        try {
            const parsed = bugReport_1.BugReportSubmissionSchema.parse(data);
            return { value: parsed };
        }
        catch (err) {
            if (typeof err?.flatten === "function") {
                const flattened = err.flatten();
                return { errors: flattened.fieldErrors };
            }
            return { errors: { _root: ["Unknown validation error"] } };
        }
    },
    getReminderRepetitionsUpperLimit: (reminder) => {
        return 24;
    },
    getReminderMinTimeBetweenUpperLimit: (reminder, utcOffsetMinutes) => {
        try {
            if ((reminder.timesPerInterval ?? 0) <= 0) {
                throw new Error('Reminder timesPerInterval is required');
            }
            const minutesPerDay = getReminderMinutesPerDay(reminder);
            const normalizedReminderDaysPerInterval = getNormalizedReminderDaysPerInterval(reminder);
            const normalizedUpperLimit = minutesPerDay *
                normalizedReminderDaysPerInterval /
                reminder.timesPerInterval;
            return Math.ceil(normalizedUpperLimit * 0.9 / 5) * 5;
        }
        catch (error) {
            return 60; // 1 hour
        }
    }
};
