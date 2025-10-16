export declare const REMINDER_COLORS: {
    readonly red: "red";
    readonly orange: "orange";
    readonly yellow: "yellow";
    readonly green: "green";
    readonly blue: "blue";
    readonly purple: "purple";
    readonly pink: "pink";
    readonly teal: "teal";
    readonly indigo: "indigo";
    readonly amber: "amber";
    readonly fuchsia: "fuchsia";
    readonly lime: "lime";
};
export type ReminderColor = {
    [key in keyof typeof REMINDER_COLORS]: {
        light: string;
        hexLight: string;
        dark: string;
        hexDark: string;
        base: string;
    };
};
export declare let cardReminderColors: ReminderColor;
