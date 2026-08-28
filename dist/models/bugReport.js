"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BugReportTypeSchema = exports.BugReportScreenshotTypeSchema = exports.BugReportSubmissionSchema = exports.BugReportScreenshotSubmissionSchema = exports.BugReportClientContextSchema = void 0;
const zod_1 = require("zod");
const deviceContext_1 = require("./deviceContext");
const MAX_SCREENSHOT_BYTES = 6 * 1024 * 1024;
const MAX_SCREENSHOT_BASE64_CHARS = 8500000;
const ALLOWED_SCREENSHOT_CONTENT_TYPES = [
    'image/png',
    'image/jpeg',
    'image/webp',
];
const ScreenshotContentTypeSchema = zod_1.z.string().refine((value) => ALLOWED_SCREENSHOT_CONTENT_TYPES.includes(value), {
    message: 'bugReport.errors.screenshot.invalidType',
});
const OptionalContactEmailSchema = zod_1.z.preprocess((value) => typeof value === 'string' && value.trim() === '' ? null : value, zod_1.z
    .string()
    .trim()
    .email('bugReport.errors.contactEmail.invalid')
    .max(320)
    .optional()
    .nullable());
exports.BugReportClientContextSchema = zod_1.z.object({
    locale: zod_1.z.string().min(2).max(35).optional().nullable(),
    themePreference: zod_1.z
        .enum(['auto', 'light', 'dark'])
        .optional()
        .nullable(),
    utcOffsetMinutes: zod_1.z.number().int().min(-840).max(840).optional().nullable(),
    appVersion: zod_1.z.string().max(50).optional().nullable(),
    device: deviceContext_1.DeviceContextSchema.optional().nullable(),
});
exports.BugReportScreenshotSubmissionSchema = zod_1.z.object({
    base64: zod_1.z
        .string()
        .min(1, 'bugReport.errors.screenshot.missingData')
        .max(MAX_SCREENSHOT_BASE64_CHARS, 'bugReport.errors.screenshot.tooLarge'),
    contentType: ScreenshotContentTypeSchema,
    fileName: zod_1.z.string().min(1).max(200).optional().nullable(),
    sizeBytes: zod_1.z
        .number()
        .int()
        .positive()
        .max(MAX_SCREENSHOT_BYTES, 'bugReport.errors.screenshot.tooLarge'),
});
exports.BugReportSubmissionSchema = zod_1.z.object({
    description: zod_1.z
        .string()
        .trim()
        .min(10, 'bugReport.errors.description.tooShort')
        .max(4000, 'bugReport.errors.description.tooLong'),
    contactEmail: OptionalContactEmailSchema,
    screenshot: exports.BugReportScreenshotSubmissionSchema.optional().nullable(),
    clientContext: exports.BugReportClientContextSchema.optional().default({}),
});
exports.BugReportScreenshotTypeSchema = zod_1.z.object({
    storagePath: zod_1.z.string().min(1),
    contentType: ScreenshotContentTypeSchema,
    fileName: zod_1.z.string().min(1).max(200).optional().nullable(),
    sizeBytes: zod_1.z.number().int().positive(),
});
exports.BugReportTypeSchema = zod_1.z.object({
    id: zod_1.z.string().optional().nullable(),
    uid: zod_1.z.string().min(1),
    description: zod_1.z
        .string()
        .trim()
        .min(10, 'bugReport.errors.description.tooShort')
        .max(4000, 'bugReport.errors.description.tooLong'),
    contactEmail: OptionalContactEmailSchema,
    screenshot: exports.BugReportScreenshotTypeSchema.optional().nullable(),
    clientContext: exports.BugReportClientContextSchema.optional().default({}),
    createdAt: zod_1.z.number().int(),
    status: zod_1.z.enum(['open', 'resolved']).default('open'),
});
