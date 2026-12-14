import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    getAverageMinutesBetweenNotifications,
    getCandidateDaysInInterval,
    getUtcDayKey,
    getUtcWeekdayKey,
    remindersHaveDifferentTimings,
} from '../helpers/reminder';
import type { Reminder } from '../models/reminder';

const SERVER_TIME_ZONES = ['UTC', 'America/New_York', 'Asia/Tokyo'];
const originalTimeZone = process.env.TZ;

const createReminder = (overrides: Partial<Reminder> = {}): Reminder => ({
    id: 'reminder-1',
    title: 'Drink water',
    color: 'blue',
    isListType: false,
    interval: 'daily',
    timesPerInterval: 4,
    weekdays: ['mon', 'tue', 'wed', 'thu', 'fri'],
    timeRange: { from: '09:00', to: '17:00' },
    minTimeBetween: 30,
    isActive: true,
    notificationsScheduledAt: [],
    ...overrides,
});

const dayKeys = (dates: Date[]) => dates.map(getUtcDayKey);

/**
 * Runs the assertion once per server time zone, so a helper that accidentally
 * uses local Date getters fails for at least one of them.
 */
const forEachServerTimeZone = (utcNow: string, assertion: () => void) => {
    for (const timeZone of SERVER_TIME_ZONES) {
        process.env.TZ = timeZone;
        vi.setSystemTime(new Date(utcNow));
        assertion();
    }
};

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
});

afterEach(() => {
    vi.useRealTimers();
    process.env.TZ = originalTimeZone;
});

describe('time zone setup', () => {
    it('really switches the process time zone, so the other tests are meaningful', () => {
        const instant = new Date('2026-04-15T02:00:00.000Z');

        process.env.TZ = 'UTC';
        const utcHours = instant.getHours();
        process.env.TZ = 'America/New_York';
        const newYorkHours = instant.getHours();

        expect(utcHours).toBe(2);
        expect(newYorkHours).toBe(22);
    });
});

describe('getUtcDayKey / getUtcWeekdayKey', () => {
    it('read the calendar day and weekday in UTC regardless of the server time zone', () => {
        forEachServerTimeZone('2026-04-15T23:30:00.000Z', () => {
            const date = new Date('2026-04-15T23:30:00.000Z');

            expect(getUtcDayKey(date)).toBe('2026-04-15');
            expect(getUtcWeekdayKey(date)).toBe('wed');
        });
    });
});

describe('getCandidateDaysInInterval', () => {
    // 2026-04-15 is a Wednesday. utcOffset +120 = user in UTC+2.

    it('daily: includes today and the next allowed day while today is still open', () => {
        forEachServerTimeZone('2026-04-15T08:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(createReminder(), 120);

            expect(dayKeys(days)).toEqual(['2026-04-15', '2026-04-16']);
        });
    });

    it('daily: starts with the next allowed day once today\'s time range is over', () => {
        forEachServerTimeZone('2026-04-15T16:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(createReminder(), 120);

            expect(dayKeys(days)).toEqual(['2026-04-16']);
        });
    });

    it('daily: skipToday ignores a still open today', () => {
        forEachServerTimeZone('2026-04-15T08:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(createReminder(), 120, true);

            expect(dayKeys(days)).toEqual(['2026-04-16']);
        });
    });

    it('daily: skips weekdays that are not allowed', () => {
        // Friday 18:00 local: today is over, Saturday and Sunday are not allowed.
        forEachServerTimeZone('2026-04-17T16:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(createReminder(), 120);

            expect(dayKeys(days)).toEqual(['2026-04-20']);
            expect(getUtcWeekdayKey(days[0])).toBe('mon');
        });
    });

    it('weekly: returns every allowed weekday within the next 8 days', () => {
        const reminder = createReminder({ interval: 'weekly', weekdays: ['mon', 'wed'] });

        forEachServerTimeZone('2026-04-15T08:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(reminder, 120);

            expect(dayKeys(days)).toEqual(['2026-04-15', '2026-04-20', '2026-04-22']);
            expect(days.map(getUtcWeekdayKey)).toEqual(['wed', 'mon', 'wed']);
        });
    });

    it('uses the user\'s local date when it differs from the UTC date', () => {
        // 20:00 UTC on Wednesday is already Thursday 05:00 for a user in UTC+9.
        forEachServerTimeZone('2026-04-15T20:00:00.000Z', () => {
            const days = getCandidateDaysInInterval(createReminder(), 540);

            expect(dayKeys(days)).toEqual(['2026-04-16', '2026-04-17']);
        });
    });
});

describe('getAverageMinutesBetweenNotifications', () => {
    it('daily with today open: spreads the reminders over one day', () => {
        forEachServerTimeZone('2026-04-15T08:00:00.000Z', () => {
            // 8 hours = 480 minutes / 4 reminders
            expect(getAverageMinutesBetweenNotifications(createReminder(), 120, false)).toBe(120);
        });
    });

    it('daily with today over: spreads the reminders over the next allowed day', () => {
        forEachServerTimeZone('2026-04-15T16:00:00.000Z', () => {
            expect(getAverageMinutesBetweenNotifications(createReminder(), 120, false)).toBe(120);
        });
    });

    it('weekly: spreads the reminders over all candidate days', () => {
        const reminder = createReminder({
            interval: 'weekly',
            weekdays: ['mon', 'wed'],
            timesPerInterval: 2,
        });

        forEachServerTimeZone('2026-04-15T08:00:00.000Z', () => {
            // 3 candidate days * 480 minutes / 2 reminders
            expect(getAverageMinutesBetweenNotifications(reminder, 120, false)).toBe(720);
        });
    });
});

describe('remindersHaveDifferentTimings', () => {
    const base = createReminder();

    it('ignores changes that do not affect timing', () => {
        expect(remindersHaveDifferentTimings(base, { ...base, title: 'Other', color: 'red', notes: 'x' })).toBe(false);
    });

    it.each([
        ['timesPerInterval', { timesPerInterval: 5 }],
        ['interval', { interval: 'weekly' }],
        ['weekdays', { weekdays: ['mon'] }],
        ['minTimeBetween', { minTimeBetween: 45 }],
        ['timeRange.from', { timeRange: { from: '10:00', to: '17:00' } }],
        ['timeRange.to', { timeRange: { from: '09:00', to: '18:00' } }],
    ] as const)('detects a changed %s', (_field, change) => {
        expect(remindersHaveDifferentTimings(base, { ...base, ...change } as Reminder)).toBe(true);
    });
});
