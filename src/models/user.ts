import { z } from 'zod';
import type { User as FirebaseUser } from 'firebase/auth';
import { DeviceContextSchema } from './deviceContext';

export const PushDeliveryStatusSchema = z.enum(['active', 'paused']);

export const PushDeliveryPausedReasonSchema = z.enum([
    'token-invalid',
    'token-missing',
    'client-cleared',
]);

const PushDeliveryPausedReasonInputSchema = z.preprocess(
    (value) => value === 'permission-denied' ? 'token-missing' : value,
    PushDeliveryPausedReasonSchema.optional().nullable(),
);

export const UserTypeSchema = z.object({
    id: z.string().optional().nullable(),
    email: z.email().optional().nullable(),
    name: z.string().optional().nullable(),
    subscription: z.enum(['free', 'premium']).default('free'),
    utcOffset: z.number().int().default(0),
    locale: z.string().default('en-US'),
    device: DeviceContextSchema.optional().nullable(),
    pushNotificationToken: z.string().optional().nullable(),
    pushTokenUpdatedAt: z.number().int().optional().nullable(),
    pushDeliveryStatus: PushDeliveryStatusSchema.optional().nullable(),
    pushDeliveryPausedReason: PushDeliveryPausedReasonInputSchema,
    lastPushAcceptedAt: z.number().int().optional().nullable(),
    lastPushFailureAt: z.number().int().optional().nullable(),
    lastPushFailureCode: z.string().optional().nullable(),
    pushDeliveryRevision: z.number().int().nonnegative().optional(),
    reminderCount: z.number().int().nonnegative().optional(),
    userReminderCount: z.number().int().nonnegative().optional(),
    adminFilterFacets: z.array(z.string()).optional(),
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
