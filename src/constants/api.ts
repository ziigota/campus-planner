const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

export const API_URL = rawApiUrl.trim().replace(/\/+$/, '');

export const API_ROUTES = {
    login: '/auth/login',
    me: '/auth/me',
    tasks: '/tasks',
} as const;

export const HTTP_STATUS = {
    ok: 200,
    noContent: 204,
    badRequest: 400,
    unauthorized: 401,
    notFound: 404,
    serverError: 500,
} as const;

export const JSON_HEADERS = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
} as const;

export const BEARER_PREFIX = 'Bearer';

export const API_MESSAGES = {
    badRequest: 'Проверьте введённые данные и попробуйте ещё раз.',
    notFound: 'Запись не найдена.',
    serverUnavailable: 'Сервер временно недоступен. Попробуйте позже.',
    requestFailed: 'Не удалось выполнить запрос.',
    sessionExpired: 'Сессия истекла. Войдите снова.',
} as const;
