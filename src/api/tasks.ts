import { API_ROUTES } from '../constants/api';
import { AUTH_MESSAGES } from '../constants/auth';
import {
    CreateTaskInput,
    Task,
    TaskListParams,
    UpdateTaskInput,
} from '../types/task';
import { isTaskPriority, isTaskStatus } from '../utils/task';
import { authorizedJsonRequest, authorizedRequest, jsonRequestInit } from './client';
import { ApiError } from './errors';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isTask(value: unknown): value is Task {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        typeof value.title === 'string' &&
        typeof value.subject === 'string' &&
        isTaskPriority(value.priority) &&
        isTaskStatus(value.status) &&
        (typeof value.dueDate === 'string' || value.dueDate === null) &&
        typeof value.createdAt === 'string' &&
        typeof value.updatedAt === 'string'
    );
}

function taskPath(id: string): string {
    return `${API_ROUTES.tasks}/${encodeURIComponent(id)}`;
}

function buildListPath(params: TaskListParams): string {
    const parts: string[] = [];

    if (params.status) {
        parts.push(`status=${encodeURIComponent(params.status)}`);
    }

    const query = params.q?.trim();
    if (query) {
        parts.push(`q=${encodeURIComponent(query)}`);
    }

    return parts.length > 0
        ? `${API_ROUTES.tasks}?${parts.join('&')}`
        : API_ROUTES.tasks;
}

function readTask(status: number, body: unknown): Task {
    if (!isRecord(body) || !isTask(body.item)) {
        throw new ApiError(status, AUTH_MESSAGES.invalidResponse);
    }

    return body.item;
}

export async function getTasks(
    token: string,
    params: TaskListParams = {},
): Promise<Task[]> {
    const { status, body } = await authorizedJsonRequest(token, buildListPath(params));

    if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isTask)) {
        throw new ApiError(status, AUTH_MESSAGES.invalidResponse);
    }

    return body.items;
}

export async function getTaskById(id: string, token: string): Promise<Task> {
    const { status, body } = await authorizedJsonRequest(token, taskPath(id));
    return readTask(status, body);
}

export async function createTask(
    input: CreateTaskInput,
    token: string,
): Promise<Task> {
    const { status, body } = await authorizedJsonRequest(
        token,
        API_ROUTES.tasks,
        jsonRequestInit('POST', input),
    );
    return readTask(status, body);
}

export async function updateTask(
    id: string,
    input: UpdateTaskInput,
    token: string,
): Promise<Task> {
    const { status, body } = await authorizedJsonRequest(
        token,
        taskPath(id),
        jsonRequestInit('PATCH', input),
    );
    return readTask(status, body);
}

export async function deleteTask(id: string, token: string): Promise<void> {
    await authorizedRequest(token, taskPath(id), { method: 'DELETE' });
}
