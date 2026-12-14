import { REMINDER_INTERVALS } from '../constants/intervals';
import { Reminder } from '../models/reminder';

export const getMinutesPerInterval = (interval: string) => {
    switch (interval) {
        case REMINDER_INTERVALS.daily:
            return 24 * 60;
        case REMINDER_INTERVALS.weekly:
            return 7 * 24 * 60;
        case REMINDER_INTERVALS.monthly:
            return 30 * 24 * 60;
        case REMINDER_INTERVALS.yearly:
            return 365 * 24 * 60;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}

export const getReminderMinutesPerDay = (reminder: Partial<Reminder>) => {
    const [fromHours, fromMinutes] = reminder.timeRange.from.split(':').map(Number);
    const [toHours, toMinutes] = reminder.timeRange.to.split(':').map(Number);

    return toHours * 60 + toMinutes - (fromHours * 60 + fromMinutes);
}

export const shouldShowReminderMinTimeBetween = (reminder: Partial<Reminder>) => {
    if ((reminder.timesPerInterval ?? 0) <= 1) {
        return false;
    }

    if ((reminder.weekdays?.length ?? 0) === 0) {
        return false;
    }

    if (!reminder.timeRange?.from || !reminder.timeRange?.to) {
        return false;
    }

    return getReminderMinutesPerDay(reminder) >= 60;
}

export const normalizeReminderMinTimeBetween = <T extends Partial<Reminder>>(reminder: T): T => {
    if (shouldShowReminderMinTimeBetween(reminder)) {
        return reminder;
    }

    return {
        ...reminder,
        minTimeBetween: 1,
    };
}

const UTC_WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/*
 * Scheduling works on "user-local" dates: a UTC timestamp shifted by the user's utcOffset.
 * Those dates must only be read and written with the UTC getters/setters, otherwise the
 * server's own time zone would be applied a second time.
 */

/** Calendar day (YYYY-MM-DD) of a user-local date. */
export const getUtcDayKey = (date: Date): string => date.toISOString().slice(0, 10);

/** Weekday key ('mon', 'tue', ...) of a user-local date. */
export const getUtcWeekdayKey = (date: Date): typeof UTC_WEEKDAY_KEYS[number] => UTC_WEEKDAY_KEYS[date.getUTCDay()];

const getUserLocalDate = (utcOffsetMinutes: number): Date => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + utcOffsetMinutes * 60;
    return new Date(userLocalTimestamp * 1000);
};

const getUtcMinutesOfDay = (date: Date): number => date.getUTCHours() * 60 + date.getUTCMinutes();

export const getAverageMinutesBetweenNotifications = (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday: boolean) => {
    const userLocalDate = getUserLocalDate(utcOffsetMinutes);

    const candidateDaysInInterval = getCandidateDaysInInterval(reminder, utcOffsetMinutes, skipToday);

    if (candidateDaysInInterval.length === 0) {
        throw new Error('No candidate days in interval for reminder, cannot calculate average minutes between notifications.');
    }

    const [fromH, fromM] = reminder.timeRange.from.split(':').map(Number);
    const [toH, toM] = reminder.timeRange.to.split(':').map(Number);
    const toMinutes = toH * 60 + toM;
    const fromMinutes = fromH * 60 + fromM;
    const availableMinutesPerDay = toMinutes - fromMinutes;
    const nowMinutes = getUtcMinutesOfDay(userLocalDate);
    const minimumMinutesLeftToday = 5;
    const nextCandidateDay = candidateDaysInInterval[0];
    const nextCandidateDayIsToday = getUtcDayKey(nextCandidateDay) === getUtcDayKey(userLocalDate);
    let canBeScheduledToday = false;

    if (nextCandidateDayIsToday) {
        if (nowMinutes < fromMinutes || (fromMinutes <= nowMinutes && nowMinutes <= toMinutes - minimumMinutesLeftToday)) {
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
}

export const getCandidateDaysInInterval = (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday = false): Date[] => {
    // for daily interval, we also need to loop over next 8 days to find next allowed weekday as today might not be allowed or already over
    const daysPerInterval = reminder.interval == 'daily' ? 7 : getNumDaysPerInterval(reminder.interval);
    const candidateDays: Date[] = [];
    const userLocalDate = getUserLocalDate(utcOffsetMinutes);
    const [toHours, toMinutesOfHour] = reminder.timeRange.to.split(':').map(Number);
    const toMinutes = toHours * 60 + toMinutesOfHour;
    const nowMinutes = getUtcMinutesOfDay(userLocalDate);
    const todayKey = getUtcDayKey(userLocalDate);
    let todayIsAllowed = false;

    for (let i = 0; i < daysPerInterval + 1; i++) {
        const candidateDay = new Date(userLocalDate);
        candidateDay.setUTCDate(userLocalDate.getUTCDate() + i);
        if (reminder.weekdays.includes(getUtcWeekdayKey(candidateDay))) {

            const dayIsToday = getUtcDayKey(candidateDay) === todayKey;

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
                    break;
                }
            }
        }
    }

    return candidateDays;
}

export const remindersHaveDifferentTimings = (reminder1: Reminder, reminder2: Reminder): boolean => {
    return reminder1.timesPerInterval !== reminder2.timesPerInterval ||
        reminder1.interval !== reminder2.interval ||
        reminder1.weekdays.join(',') !== reminder2.weekdays.join(',') ||
        reminder1.minTimeBetween !== reminder2.minTimeBetween ||
        reminder1.timeRange.from !== reminder2.timeRange.from ||
        reminder1.timeRange.to !== reminder2.timeRange.to;
}

function getNumDaysPerInterval(interval: string): number {
    switch (interval) {
        case REMINDER_INTERVALS.daily:
            return 1;
        case REMINDER_INTERVALS.weekly:
            return 7;
        case REMINDER_INTERVALS.monthly:
            return 30;
        case REMINDER_INTERVALS.yearly:
            return 365;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}
