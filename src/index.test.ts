import {
    createExecutionContext,
    waitOnExecutionContext
} from 'cloudflare:test';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { Env } from '../worker-configuration';
import worker from '../src';
import {
    LATEST_RELEASE_URL,
    latestRelease,
    mockFetch
} from './testUtils/mockFetch';

// For now, you'll need to do something like this to get a correctly-typed
// `Request` to pass to `worker.fetch()`.
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe('handle GET', () => {
    beforeEach(() => {
        mockFetch({ [LATEST_RELEASE_URL]: () => Response.json(latestRelease) });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('responds with 200', async () => {
        const request = new IncomingRequest('http://example.com');
        // Create an empty context to pass to `worker.fetch()`
        const ctx = createExecutionContext();
        const env: Env = {
            GITHUB_ACCOUNT: 'killeencode',
            GITHUB_REPO: 'brancato'
        };
        // @ts-expect-error
        const response = await worker.fetch(request, env, ctx);
        // Wait for all `Promise`s passed to `ctx.waitUntil()` to settle before running test assertions
        await waitOnExecutionContext(ctx);
        expect(response.status).toBe(200);
    });
});
