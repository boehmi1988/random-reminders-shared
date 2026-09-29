import { z } from 'zod';
import type { User as FirebaseUser } from 'firebase/auth';
export declare const PushDeliveryStatusSchema: z.ZodEnum<{
    active: "active";
    paused: "paused";
}>;
export declare const PushDeliveryPausedReasonSchema: z.ZodEnum<{
    "token-invalid": "token-invalid";
    "token-missing": "token-missing";
    "client-cleared": "client-cleared";
}>;
export declare const UserTypeSchema: z.ZodObject<{
    id: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodEmail>>;
    name: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    subscription: z.ZodDefault<z.ZodEnum<{
        free: "free";
        premium: "premium";
    }>>;
    utcOffset: z.ZodDefault<z.ZodNumber>;
    locale: z.ZodDefault<z.ZodString>;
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
    pushNotificationToken: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pushTokenUpdatedAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    pushDeliveryStatus: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        active: "active";
        paused: "paused";
    }>>>;
    pushDeliveryPausedReason: z.ZodPipe<z.ZodTransform<unknown, unknown>, z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        "token-invalid": "token-invalid";
        "token-missing": "token-missing";
        "client-cleared": "client-cleared";
    }>>>>;
    lastPushAcceptedAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    lastPushFailureAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    lastPushFailureCode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pushDeliveryRevision: z.ZodOptional<z.ZodNumber>;
    reminderCount: z.ZodOptional<z.ZodNumber>;
    userReminderCount: z.ZodOptional<z.ZodNumber>;
    adminFilterFacets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    createdAt: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    lastActiveAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    firebaseUser: z.ZodOptional<z.ZodAny>;
    errors: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type User = z.infer<typeof UserTypeSchema> & {
    firebaseUser?: FirebaseUser;
};
export declare const buildUserSchema: () => z.ZodObject<{
    id: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodEmail>>;
    name: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    subscription: z.ZodDefault<z.ZodEnum<{
        free: "free";
        premium: "premium";
    }>>;
    utcOffset: z.ZodDefault<z.ZodNumber>;
    locale: z.ZodDefault<z.ZodString>;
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
    pushNotificationToken: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pushTokenUpdatedAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    pushDeliveryStatus: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        active: "active";
        paused: "paused";
    }>>>;
    pushDeliveryPausedReason: z.ZodPipe<z.ZodTransform<unknown, unknown>, z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        "token-invalid": "token-invalid";
        "token-missing": "token-missing";
        "client-cleared": "client-cleared";
    }>>>>;
    lastPushAcceptedAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    lastPushFailureAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    lastPushFailureCode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pushDeliveryRevision: z.ZodOptional<z.ZodNumber>;
    reminderCount: z.ZodOptional<z.ZodNumber>;
    userReminderCount: z.ZodOptional<z.ZodNumber>;
    adminFilterFacets: z.ZodOptional<z.ZodArray<z.ZodString>>;
    createdAt: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    lastActiveAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    firebaseUser: z.ZodOptional<z.ZodAny>;
    errors: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
