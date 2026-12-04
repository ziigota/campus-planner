import { API_MESSAGES, HTTP_STATUS, JSON_HEADERS } from '../constants/api';
import { authorizedFetch } from './authorizedFetch';
import { ApiError } from './errors';
import { readJson } from './http';

function getUserMessage(status: number): string {
    if (status === HTTP_STATUS.badRequest) {
        return API_MESSAGES.badRequest;
    }

    if (status === HTTP_STATUS.notFound) {
        return API_MESSAGES.notFound;
    }

    if (status >= HTTP_STATUS.serverError) {
        return API_MESSAGES.serverUnavailable;
    }

    return API_MESSAGES.requestFailed;
}

export async function authorizedRequest(
    token: string,
    path: string,
    init: RequestInit = {},
): Promise<Response> {
    const response = await authorizedFetch(token, path, init);

    if (!response.ok) {
        throw new ApiError(response.status, getUserMessage(response.status));
    }

    return response;
}

export async function authorizedJsonRequest(
    token: string,
    path: string,
    init: RequestInit = {},
): Promise<{ status: number; body: unknown }> {
    const response = await authorizedRequest(token, path, init);
    return { status: response.status, body: await readJson(response) };
}

export function jsonRequestInit(method: string, payload: unknown): RequestInit {
    return {
        method,
        headers: JSON_HEADERS,
        body: JSON.stringify(payload),
    };
}
