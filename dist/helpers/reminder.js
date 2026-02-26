"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.remindersHaveDifferentTimings = exports.getCandidateDaysInInterval = exports.getWallClockMinTimeBetweenUpperLimit = exports.getAverageMinutesBetweenNotifications = exports.getMinutesPerInterval = void 0;
const intervals_1 = require("../constants/intervals");
const getMinutesPerInterval = (interval) => {
    switch (interval) {
        case intervals_1.REMINDER_INTERVALS.daily:
            return 24 * 60;
        case intervals_1.REMINDER_INTERVALS.weekly:
            return 7 * 24 * 60;
        case intervals_1.REMINDER_INTERVALS.monthly:
            return 30 * 24 * 60;
        case intervals_1.REMINDER_INTERVALS.yearly:
            return 365 * 24 * 60;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
};
exports.getMinutesPerInterval = getMinutesPerInterval;
const getAverageMinutesBetweenNotifications = (reminder, utcOffsetMinutes, skipToday) => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + utcOffsetMinutes * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const candidateDaysInInterval = (0, exports.getCandidateDaysInInterval)(reminder, utcOffsetMinutes, skipToday);
    if (candidateDaysInInterval.length === 0) {
        throw new Error('No candidate days in interval for reminder, cannot calculate average minutes between notifications.');
    }
    const [fromH, fromM] = reminder.timeRange.from.split(':').map(Number);
    const [toH, toM] = reminder.timeRange.to.split(':').map(Number);
    const toMinutes = toH * 60 + toM;
    const fromMinutes = fromH * 60 + fromM;
    const availableMinutesPerDay = toMinutes - fromMinutes;
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    const minimumMinutesLeftToday = 5;
    const nextCandidateDay = candidateDaysInInterval[0];
    const nextCandidateDayIsToday = nextCandidateDay.toDateString() === userLocalDate.toDateString();
    let canBeScheduledToday = false;
    if (nextCandidateDayIsToday) {
        if (nowMinutes < fromMinutes || (fromMinutes <= nowMinutes && nowMinutes <= toMinutes - minimumMinutesLeftToday)) {
            console.log('Scheduling can happen today', nowMinutes, fromMinutes, toMinutes, utcOffsetMinutes);
            canBeScheduledToday = true;
        }
    }
    let numberOfCandidateDaysInInterval = candidateDaysInInterval.length;
    // for daily interval, if we can schedule today, we want to schedule for today and the next allowed day
    // but need to guarantee the exact number of reminders per day - not total number spread over 2 days
    if (canBeScheduledToday && reminder.interval == 'daily') {
        numberOfCandidateDaysInInterval = 1;
    }
    const availableMinutesInInterval = numberOfCandidateDaysInInterval * availableMinutesPerDay;
    return Math.floor(availableMinutesInInterval / (reminder.timesPerInterval));
};
exports.getAverageMinutesBetweenNotifications = getAverageMinutesBetweenNotifications;
/**
 * Builds concrete local-time windows in which notifications are allowed.
 * Each candidate day contributes exactly one [from,to] window.
 */
const buildAllowedWindows = (reminder, utcOffsetMinutes, skipToday = false) => {
    if (!reminder.timeRange?.from || !reminder.timeRange?.to) {
        throw new Error('Reminder timeRange is required');
    }
    const candidateDays = (0, exports.getCandidateDaysInInterval)(reminder, utcOffsetMinutes, skipToday);
    if (candidateDays.length === 0) {
        return [];
    }
    const [fromH, fromM] = reminder.timeRange.from.split(':').map(Number);
    const [toH, toM] = reminder.timeRange.to.split(':').map(Number);
    const windows = [];
    for (const day of candidateDays) {
        // Keep everything in the same local timeline representation used by candidateDays.
        const start = new Date(day);
        start.setHours(0, 0, 0, 0);
        start.setMinutes(fromH * 60 + fromM);
        const end = new Date(day);
        end.setHours(0, 0, 0, 0);
        end.setMinutes(toH * 60 + toM);
        const startMs = start.getTime();
        const endMs = end.getTime();
        if (endMs > startMs) {
            windows.push({ startMs, endMs });
        }
    }
    windows.sort((a, b) => a.startMs - b.startMs);
    return windows;
};
/**
 * Greedy feasibility check:
 * Place notifications as early as possible while enforcing a fixed wall-clock gap.
 */
const canPlaceWithMinGap = (windows, count, gapMinutes) => {
    if (count <= 0) {
        return false;
    }
    if (windows.length === 0) {
        return false;
    }
    const gapMs = gapMinutes * 60 * 1000;
    let windowIndex = 0;
    let lastPlacedMs = windows[0].startMs;
    let placed = 1;
    if (count === 1) {
        return true;
    }
    while (placed < count) {
        const earliestNext = lastPlacedMs + gapMs;
        // Skip windows that end before the next allowed placement time.
        while (windowIndex < windows.length && windows[windowIndex].endMs < earliestNext) {
            windowIndex++;
        }
        if (windowIndex >= windows.length) {
            return false;
        }
        const window = windows[windowIndex];
        const candidateMs = Math.max(earliestNext, window.startMs);
        // Placement does not fit in this window, try the next one.
        if (candidateMs > window.endMs) {
            windowIndex++;
            continue;
        }
        lastPlacedMs = candidateMs;
        placed++;
    }
    return true;
};
/**
 * Returns the exact maximum wall-clock minTimeBetween (in minutes) that still
 * allows placing `timesPerInterval` notifications into the allowed windows.
 */
const getWallClockMinTimeBetweenUpperLimit = (reminder, utcOffsetMinutes, skipToday = false) => {
    const timesPerInterval = reminder.timesPerInterval ?? 0;
    if (timesPerInterval <= 1) {
        return 0;
    }
    const windows = buildAllowedWindows(reminder, utcOffsetMinutes, skipToday);
    if (windows.length === 0) {
        throw new Error('No candidate windows for reminder');
    }
    const firstStart = windows[0].startMs;
    const lastEnd = windows[windows.length - 1].endMs;
    if (lastEnd <= firstStart) {
        throw new Error('Invalid allowed windows');
    }
    let low = 1;
    let high = Math.floor((lastEnd - firstStart) / (60 * 1000));
    let best = 0;
    // Binary search the largest feasible integer minute gap.
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (canPlaceWithMinGap(windows, timesPerInterval, mid)) {
            best = mid;
            low = mid + 1;
        }
        else {
            high = mid - 1;
        }
    }
    return best;
};
exports.getWallClockMinTimeBetweenUpperLimit = getWallClockMinTimeBetweenUpperLimit;
const getCandidateDaysInInterval = (reminder, utcOffsetMinutes, skipToday = false) => {
    // for daily interval, we also need to loop over next 8 days to find next allowed weekday as today might not be allowed or already over
    const daysPerInterval = reminder.interval == 'daily' ? 7 : getNumDaysPerInterval(reminder.interval);
    const candidateDays = [];
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + utcOffsetMinutes * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const toMinutes = reminder.timeRange.to.split(':').map(Number)[0] * 60 + reminder.timeRange.to.split(':').map(Number)[1];
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    let todayIsAllowed = false;
    for (let i = 0; i < daysPerInterval + 1; i++) {
        const candidateDay = new Date(userLocalDate);
        candidateDay.setDate(userLocalDate.getDate() + i);
        const candidateWeekday = candidateDay.toLocaleString('en-US', { weekday: 'short' }).toLowerCase();
        // @ts-ignore
        if (reminder.weekdays.includes(candidateWeekday)) {
            const dayIsToday = candidateDay.toDateString() === userLocalDate.toDateString();
            if (dayIsToday && skipToday)
                continue;
            if (!dayIsToday || (dayIsToday && nowMinutes < toMinutes)) {
                if (dayIsToday)
                    todayIsAllowed = true;
                candidateDays.push(candidateDay);
            }
            if (reminder.interval == 'daily') {
                // for daily interval, we only need the next allowed weekday
                // if today is allowed we take 2 days, otherwise just 1
                if ((todayIsAllowed && candidateDays.length == 2) || (!todayIsAllowed && candidateDays.length == 1)) {
                    console.log('Found enough candidate days for daily interval, stopping search.', candidateDays.length);
                    break;
                }
            }
        }
    }
    console.log("candidateDays", candidateDays);
    return candidateDays;
};
exports.getCandidateDaysInInterval = getCandidateDaysInInterval;
const remindersHaveDifferentTimings = (reminder1, reminder2) => {
    return reminder1.timesPerInterval !== reminder2.timesPerInterval ||
        reminder1.interval !== reminder2.interval ||
        reminder1.weekdays.join(',') !== reminder2.weekdays.join(',') ||
        reminder1.timesPerInterval !== reminder2.timesPerInterval ||
        reminder1.minTimeBetween !== reminder2.minTimeBetween ||
        reminder1.timeRange.from !== reminder2.timeRange.from ||
        reminder1.timeRange.to !== reminder2.timeRange.to;
};
exports.remindersHaveDifferentTimings = remindersHaveDifferentTimings;
function getNumDaysPerInterval(interval) {
    switch (interval) {
        case intervals_1.REMINDER_INTERVALS.daily:
            return 1;
        case intervals_1.REMINDER_INTERVALS.weekly:
            return 7;
        case intervals_1.REMINDER_INTERVALS.monthly:
            return 30;
        case intervals_1.REMINDER_INTERVALS.yearly:
            return 365;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}
