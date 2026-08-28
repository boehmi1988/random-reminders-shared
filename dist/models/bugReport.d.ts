import { z } from 'zod';
export declare const BugReportClientContextSchema: z.ZodObject<{
    locale: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    themePreference: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        auto: "auto";
        light: "light";
        dark: "dark";
    }>>>;
    utcOffsetMinutes: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    appVersion: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    device: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        platform: z.ZodEnum<{
            ios: "ios";
            android: "android";
            web: "web";
        }>;
        operatingSystem: z.ZodEnum<{
            unknown: "unknown";
            ios: "ios";
            android: "android";
            windows: "windows";
            mac: "mac";
        }>;
        osVersion: z.ZodString;
        model: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const BugReportScreenshotSubmissionSchema: z.ZodObject<{
    base64: z.ZodString;
    contentType: z.ZodString;
    fileName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sizeBytes: z.ZodNumber;
}, z.core.$strip>;
export declare const BugReportSubmissionSchema: z.ZodObject<{
    description: z.ZodString;
    contactEmail: z.ZodPipe<z.ZodTransform<unknown, unknown>, z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    screenshot: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        base64: z.ZodString;
        contentType: z.ZodString;
        fileName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        sizeBytes: z.ZodNumber;
    }, z.core.$strip>>>;
    clientContext: z.ZodDefault<z.ZodOptional<z.ZodObject<{
        locale: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        themePreference: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
            auto: "auto";
            light: "light";
            dark: "dark";
        }>>>;
        utcOffsetMinutes: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
        appVersion: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        device: z.ZodNullable<z.ZodOptional<z.ZodObject<{
            platform: z.ZodEnum<{
                ios: "ios";
                android: "android";
                web: "web";
            }>;
            operatingSystem: z.ZodEnum<{
                unknown: "unknown";
                ios: "ios";
                android: "android";
                windows: "windows";
                mac: "mac";
            }>;
            osVersion: z.ZodString;
            model: z.ZodString;
        }, z.core.$strip>>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const BugReportScreenshotTypeSchema: z.ZodObject<{
    storagePath: z.ZodString;
    contentType: z.ZodString;
    fileName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sizeBytes: z.ZodNumber;
}, z.core.$strip>;
export declare const BugReportTypeSchema: z.ZodObject<{
    id: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    uid: z.ZodString;
    description: z.ZodString;
    contactEmail: z.ZodPipe<z.ZodTransform<unknown, unknown>, z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    screenshot: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        storagePath: z.ZodString;
        contentType: z.ZodString;
        fileName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        sizeBytes: z.ZodNumber;
    }, z.core.$strip>>>;
    clientContext: z.ZodDefault<z.ZodOptional<z.ZodObject<{
        locale: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        themePreference: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
            auto: "auto";
            light: "light";
            dark: "dark";
        }>>>;
        utcOffsetMinutes: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
        appVersion: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        device: z.ZodNullable<z.ZodOptional<z.ZodObject<{
            platform: z.ZodEnum<{
                ios: "ios";
                android: "android";
                web: "web";
            }>;
            operatingSystem: z.ZodEnum<{
                unknown: "unknown";
                ios: "ios";
                android: "android";
                windows: "windows";
                mac: "mac";
            }>;
            osVersion: z.ZodString;
            model: z.ZodString;
        }, z.core.$strip>>>;
    }, z.core.$strip>>>;
    createdAt: z.ZodNumber;
    status: z.ZodDefault<z.ZodEnum<{
        open: "open";
        resolved: "resolved";
    }>>;
}, z.core.$strip>;
export type BugReportSubmission = z.infer<typeof BugReportSubmissionSchema>;
export type BugReport = z.infer<typeof BugReportTypeSchema>;
