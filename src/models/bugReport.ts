import { z } from 'zod';
import { DeviceContextSchema } from './deviceContext';

const MAX_SCREENSHOT_BYTES = 6 * 1024 * 1024;
const MAX_SCREENSHOT_BASE64_CHARS = 8_500_000;
const ALLOWED_SCREENSHOT_CONTENT_TYPES = [
    'image/png',
    'image/jpeg',
    'image/webp',
] as const;

const ScreenshotContentTypeSchema = z.string().refine(
    (value) =>
        ALLOWED_SCREENSHOT_CONTENT_TYPES.includes(
            value as (typeof ALLOWED_SCREENSHOT_CONTENT_TYPES)[number],
        ),
    {
        message: 'bugReport.errors.screenshot.invalidType',
    },
);

const OptionalContactEmailSchema = z.preprocess(
    (value) =>
        typeof value === 'string' && value.trim() === '' ? null : value,
    z
        .string()
        .trim()
        .email('bugReport.errors.contactEmail.invalid')
        .max(320)
        .optional()
        .nullable(),
);

export const BugReportClientContextSchema = z.object({
    locale: z.string().min(2).max(35).optional().nullable(),
    themePreference: z
        .enum(['auto', 'light', 'dark'])
        .optional()
        .nullable(),
    utcOffsetMinutes: z.number().int().min(-840).max(840).optional().nullable(),
    appVersion: z.string().max(50).optional().nullable(),
    device: DeviceContextSchema.optional().nullable(),
});

export const BugReportScreenshotSubmissionSchema = z.object({
    base64: z
        .string()
        .min(1, 'bugReport.errors.screenshot.missingData')
        .max(
            MAX_SCREENSHOT_BASE64_CHARS,
            'bugReport.errors.screenshot.tooLarge',
        ),
    contentType: ScreenshotContentTypeSchema,
    fileName: z.string().min(1).max(200).optional().nullable(),
    sizeBytes: z
        .number()
        .int()
        .positive()
        .max(MAX_SCREENSHOT_BYTES, 'bugReport.errors.screenshot.tooLarge'),
});

export const BugReportSubmissionSchema = z.object({
    description: z
        .string()
        .trim()
        .min(10, 'bugReport.errors.description.tooShort')
        .max(4000, 'bugReport.errors.description.tooLong'),
    contactEmail: OptionalContactEmailSchema,
    screenshot: BugReportScreenshotSubmissionSchema.optional().nullable(),
    clientContext: BugReportClientContextSchema.optional().default({}),
});

export const BugReportScreenshotTypeSchema = z.object({
    storagePath: z.string().min(1),
    contentType: ScreenshotContentTypeSchema,
    fileName: z.string().min(1).max(200).optional().nullable(),
    sizeBytes: z.number().int().positive(),
});

export const BugReportTypeSchema = z.object({
    id: z.string().optional().nullable(),
    uid: z.string().min(1),
    description: z
        .string()
        .trim()
        .min(10, 'bugReport.errors.description.tooShort')
        .max(4000, 'bugReport.errors.description.tooLong'),
    contactEmail: OptionalContactEmailSchema,
    screenshot: BugReportScreenshotTypeSchema.optional().nullable(),
    clientContext: BugReportClientContextSchema.optional().default({}),
    createdAt: z.number().int(),
    status: z.enum(['open', 'resolved']).default('open'),
});

export type BugReportSubmission = z.infer<typeof BugReportSubmissionSchema>;
export type BugReport = z.infer<typeof BugReportTypeSchema>;
