import { z } from 'zod';

export const DeviceContextSchema = z.object({
    platform: z.enum(['ios', 'android', 'web']),
    operatingSystem: z.enum(['ios', 'android', 'windows', 'mac', 'unknown']),
    osVersion: z.string().max(100),
    model: z.string().max(200),
});

export type DeviceContext = z.infer<typeof DeviceContextSchema>;
