"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildUserSchema = exports.UserTypeSchema = exports.PushDeliveryPausedReasonSchema = exports.PushDeliveryStatusSchema = exports.PushPermissionStatusSchema = void 0;
const zod_1 = require("zod");
const deviceContext_1 = require("./deviceContext");
exports.PushPermissionStatusSchema = zod_1.z.enum([
    'granted',
    'denied',
    'prompt',
    'prompt-with-rationale',
]);
exports.PushDeliveryStatusSchema = zod_1.z.enum(['active', 'paused']);
exports.PushDeliveryPausedReasonSchema = zod_1.z.enum([
    'permission-denied',
    'token-invalid',
    'token-missing',
    'client-cleared',
]);
exports.UserTypeSchema = zod_1.z.object({
    id: zod_1.z.string().optional().nullable(),
    email: zod_1.z.email().optional().nullable(),
    name: zod_1.z.string().optional().nullable(),
    subscription: zod_1.z.enum(['free', 'premium']).default('free'),
    utcOffset: zod_1.z.number().int().default(0),
    locale: zod_1.z.string().default('en-US'),
    device: deviceContext_1.DeviceContextSchema.optional().nullable(),
    pushNotificationToken: zod_1.z.string().optional().nullable(),
    pushPermissionStatus: exports.PushPermissionStatusSchema.optional().nullable(),
    pushPermissionCheckedAt: zod_1.z.number().int().optional().nullable(),
    pushTokenUpdatedAt: zod_1.z.number().int().optional().nullable(),
    pushDeliveryStatus: exports.PushDeliveryStatusSchema.optional().nullable(),
    pushDeliveryPausedReason: exports.PushDeliveryPausedReasonSchema.optional().nullable(),
    lastPushAcceptedAt: zod_1.z.number().int().optional().nullable(),
    lastPushFailureAt: zod_1.z.number().int().optional().nullable(),
    lastPushFailureCode: zod_1.z.string().optional().nullable(),
    pushDeliveryRevision: zod_1.z.number().int().nonnegative().optional(),
    createdAt: zod_1.z.number().int().optional().default(Date.now()),
    lastActiveAt: zod_1.z.number().int().optional().nullable(),
    firebaseUser: zod_1.z.any().optional(),
    errors: zod_1.z.array(zod_1.z.string()).optional(),
});
const buildUserSchema = () => {
    return exports.UserTypeSchema.extend({});
};
exports.buildUserSchema = buildUserSchema;
