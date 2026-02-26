"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validation = void 0;
const reminder_1 = require("../models/reminder");
const user_1 = require("../models/user");
const bugReport_1 = require("../models/bugReport");
const reminder_2 = require("../helpers/reminder");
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
    getReminderMinTimeBetweenUpperLimit: (reminder, utcOffsetMinutes, useWallClock) => {
        // Conservative wall-clock cap:
        // - start with exact wall-clock maximum
        // - apply 90% safety factor
        // - round up to next full 5 minutes
        // - never exceed the exact wall-clock maximum
        try {
            let exactMax;
            if (useWallClock) {
                exactMax = (0, reminder_2.getWallClockMinTimeBetweenUpperLimit)(reminder, utcOffsetMinutes, false);
            }
            else {
                exactMax = (0, reminder_2.getAverageMinutesBetweenNotifications)(reminder, utcOffsetMinutes, false);
            }
            const candidate = Math.ceil(exactMax * 0.9 / 5) * 5;
            // Clamp to exactMax so the UI cap never advertises an impossible value.
            const cap = Math.min(exactMax, candidate);
            return Math.max(1, cap);
        }
        catch (error) {
            // If we cannot calculate average minutes, return a safe default
            return 60; // 1 hour
        }
    }
};
