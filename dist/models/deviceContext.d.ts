import { z } from 'zod';
export declare const DeviceContextSchema: z.ZodObject<{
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
}, z.core.$strip>;
export type DeviceContext = z.infer<typeof DeviceContextSchema>;
