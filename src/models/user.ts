import { z } from 'zod';
import { _ } from 'svelte-i18n';
import { get } from 'svelte/store';
import type { User as FirebaseUser } from 'firebase/auth';

export const UserTypeSchema = z.object({
    id: z.string().optional().nullable(),
    email: z.email().optional().nullable(),
    name: z.string().optional().nullable(),
    subscription: z.enum(['free', 'premium']).default('free'),
    utcOffset: z.number().int().default(0),
    locale: z.string().default('en-US'),
    pushNotificationToken: z.string().optional().nullable(),
    createdAt: z.number().int().optional().default(Date.now()),
    firebaseUser: z.any().optional(),
    errors: z.array(z.string()).optional(),
});

export type User = z.infer<typeof UserTypeSchema> & {
    firebaseUser?: FirebaseUser;
};

export const buildUserSchema = () => {
    const t = get(_);

    return UserTypeSchema.extend({

    });
}
