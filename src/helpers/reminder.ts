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

export const getAverageMinutesBetweenNotifications = (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday: boolean) => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + utcOffsetMinutes * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);

    const candidateDaysInInterval = getCandidateDaysInInterval(reminder, utcOffsetMinutes, skipToday);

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
}

export const getCandidateDaysInInterval = (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday = false): Date[] => {
    // for daily interval, we also need to loop over next 8 days to find next allowed weekday as today might not be allowed or already over
    const daysPerInterval = reminder.interval == 'daily' ? 7 : getNumDaysPerInterval(reminder.interval);
    const candidateDays: Date[] = [];
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + utcOffsetMinutes * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const toMinutes = reminder.timeRange.to.split(':').map(Number)[0] * 60 + reminder.timeRange.to.split(':').map(Number)[1];
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    let todayIsAllowed = false;

    for (let i = 0; i < daysPerInterval + 1; i++) {
        const candidateDay = new Date(userLocalDate);
        candidateDay.setDate(userLocalDate.getDate() + i);
        const candidateWeekday = candidateDay.toLocaleString('en-US', {weekday: 'short'}).toLowerCase();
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
}

export const remindersHaveDifferentTimings = (reminder1: Reminder, reminder2: Reminder): boolean => {
    return reminder1.timesPerInterval !== reminder2.timesPerInterval ||
        reminder1.interval !== reminder2.interval ||
        reminder1.weekdays.join(',') !== reminder2.weekdays.join(',') ||
        reminder1.timesPerInterval !== reminder2.timesPerInterval ||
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
