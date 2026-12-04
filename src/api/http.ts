import { API_URL } from '../constants/api';
import { AUTH_MESSAGES } from '../constants/auth';
import { ApiError } from './errors';

export async function sendRequest(
    path: string,
    init?: RequestInit,
): Promise<Response> {
    if (!API_URL) {
        throw new ApiError(null, AUTH_MESSAGES.missingApiUrl);
    }

    try {
        return await fetch(`${API_URL}${path}`, init);
    } catch {
        throw new ApiError(null, AUTH_MESSAGES.network);
    }
}

export async function readJson(response: Response): Promise<unknown> {
    try {
        return await response.json();
    } catch {
        return null;
    }
}
