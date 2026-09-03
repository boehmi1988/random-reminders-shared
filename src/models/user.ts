import { z } from 'zod';
import type { User as FirebaseUser } from 'firebase/auth';
import { DeviceContextSchema } from './deviceContext';

export const UserTypeSchema = z.object({
    id: z.string().optional().nullable(),
    email: z.email().optional().nullable(),
    name: z.string().optional().nullable(),
    subscription: z.enum(['free', 'premium']).default('free'),
    utcOffset: z.number().int().default(0),
    locale: z.string().default('en-US'),
    device: DeviceContextSchema.optional().nullable(),
    pushNotificationToken: z.string().optional().nullable(),
    createdAt: z.number().int().optional().default(Date.now()),
    lastActiveAt: z.number().int().optional().nullable(),
    firebaseUser: z.any().optional(),
    errors: z.array(z.string()).optional(),
});

export type User = z.infer<typeof UserTypeSchema> & {
    firebaseUser?: FirebaseUser;
};

export const buildUserSchema = () => {
    return UserTypeSchema.extend({

    });
}
