"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceContextSchema = void 0;
const zod_1 = require("zod");
exports.DeviceContextSchema = zod_1.z.object({
    platform: zod_1.z.enum(['ios', 'android', 'web']),
    operatingSystem: zod_1.z.enum(['ios', 'android', 'windows', 'mac', 'unknown']),
    osVersion: zod_1.z.string().max(100),
    model: zod_1.z.string().max(200),
});
