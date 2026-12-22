import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import {
    getReleases,
    getLatestRelease,
    findAssetSignature,
    Asset
} from './github';
import { Env } from '../../worker-configuration';
import {
    LATEST_RELEASE_URL,
    latestRelease,
    mockFetch
} from '../testUtils/mockFetch';

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

// Mock the Env object
const env: Env = {
    GITHUB_ACCOUNT: 'killeencode',
    GITHUB_REPO: 'brancato'
};

describe('github', () => {
    beforeEach(() => {
        mockFetch({
            [LATEST_RELEASE_URL]: () => Response.json(latestRelease),
            'http://example.com/test.sig': () => new Response('test signature'),
            'http://example.com/lol.sig': () => new Response('lol signature')
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('getReleases', async () => {
        const request = new IncomingRequest('http://example.com');
        const response = await getReleases(request, env);
        expect(response).toBeInstanceOf(Response);
        expect(response.status).toBe(200);
    });

    it('getLatestRelease', async () => {
        const request = new IncomingRequest('http://example.com');
        const release = await getLatestRelease(request, env);
        expect(release).toEqual(
            expect.objectContaining({
                tag_name: expect.any(String),
                assets: expect.any(Array),
                body: expect.any(String),
                published_at: expect.any(String)
            })
        );
    });

    it('findAssetSignature', async () => {
        const assets: Asset[] = [
            {
                name: 'test.sig',
                browser_download_url: 'http://example.com/test.sig'
            },
            {
                name: 'lol.sig',
                browser_download_url: 'http://example.com/lol.sig'
            },
            {
                name: 'test.zip',
                browser_download_url: 'http://example.com/test'
            }
        ];
        const signature = await findAssetSignature('test', assets);
        expect(signature).toBe('test signature');
    });
});
