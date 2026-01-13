import { HttpStatus } from "@nestjs/common";

export function successResponse({ message, code, data }: any) {
    if (!message) message = 'Successful';
    if (!code) code = HttpStatus.OK;
    return {
        message,
        code,
        data,
    };
}