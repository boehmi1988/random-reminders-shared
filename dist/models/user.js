"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildUserSchema = exports.UserTypeSchema = void 0;
const zod_1 = require("zod");
const svelte_i18n_1 = require("svelte-i18n");
const store_1 = require("svelte/store");
exports.UserTypeSchema = zod_1.z.object({
    id: zod_1.z.string().optional().nullable(),
    email: zod_1.z.email().optional().nullable(),
    name: zod_1.z.string().optional().nullable(),
    subscription: zod_1.z.enum(['free', 'premium']).default('free'),
    utcOffset: zod_1.z.number().int().default(0),
    locale: zod_1.z.string().default('en-US'),
    pushNotificationToken: zod_1.z.string().optional().nullable(),
    createdAt: zod_1.z.number().int().optional().default(Date.now()),
    firebaseUser: zod_1.z.any().optional(),
    errors: zod_1.z.array(zod_1.z.string()).optional(),
});
const buildUserSchema = () => {
    const t = (0, store_1.get)(svelte_i18n_1._);
    return exports.UserTypeSchema.extend({});
};
exports.buildUserSchema = buildUserSchema;
