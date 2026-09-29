"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildUserSchema = exports.UserTypeSchema = exports.PushDeliveryPausedReasonSchema = exports.PushDeliveryStatusSchema = void 0;
const zod_1 = require("zod");
const deviceContext_1 = require("./deviceContext");
exports.PushDeliveryStatusSchema = zod_1.z.enum(['active', 'paused']);
exports.PushDeliveryPausedReasonSchema = zod_1.z.enum([
    'token-invalid',
    'token-missing',
    'client-cleared',
]);
const PushDeliveryPausedReasonInputSchema = zod_1.z.preprocess((value) => value === 'permission-denied' ? 'token-missing' : value, exports.PushDeliveryPausedReasonSchema.optional().nullable());
exports.UserTypeSchema = zod_1.z.object({
    id: zod_1.z.string().optional().nullable(),
    email: zod_1.z.email().optional().nullable(),
    name: zod_1.z.string().optional().nullable(),
    subscription: zod_1.z.enum(['free', 'premium']).default('free'),
    utcOffset: zod_1.z.number().int().default(0),
    locale: zod_1.z.string().default('en-US'),
    device: deviceContext_1.DeviceContextSchema.optional().nullable(),
    pushNotificationToken: zod_1.z.string().optional().nullable(),
    pushTokenUpdatedAt: zod_1.z.number().int().optional().nullable(),
    pushDeliveryStatus: exports.PushDeliveryStatusSchema.optional().nullable(),
    pushDeliveryPausedReason: PushDeliveryPausedReasonInputSchema,
    lastPushAcceptedAt: zod_1.z.number().int().optional().nullable(),
    lastPushFailureAt: zod_1.z.number().int().optional().nullable(),
    lastPushFailureCode: zod_1.z.string().optional().nullable(),
    pushDeliveryRevision: zod_1.z.number().int().nonnegative().optional(),
    reminderCount: zod_1.z.number().int().nonnegative().optional(),
    userReminderCount: zod_1.z.number().int().nonnegative().optional(),
    adminFilterFacets: zod_1.z.array(zod_1.z.string()).optional(),
    createdAt: zod_1.z.number().int().optional().default(Date.now()),
    lastActiveAt: zod_1.z.number().int().optional().nullable(),
    firebaseUser: zod_1.z.any().optional(),
    errors: zod_1.z.array(zod_1.z.string()).optional(),
});
const buildUserSchema = () => {
    return exports.UserTypeSchema.extend({});
};
exports.buildUserSchema = buildUserSchema;
