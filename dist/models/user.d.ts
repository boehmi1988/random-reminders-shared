import { z } from 'zod';
import type { User as FirebaseUser } from 'firebase/auth';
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
    createdAt: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    lastActiveAt: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    firebaseUser: z.ZodOptional<z.ZodAny>;
    errors: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
