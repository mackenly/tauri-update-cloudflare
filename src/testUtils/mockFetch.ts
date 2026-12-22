import { vi } from 'vitest';

/**
 * Replace the global fetch so tests never touch the network.
 * Any URL without a registered response throws, so an unexpected request fails
 * the test instead of silently going out.
 * @param responses Map of exact URL to a factory for its response
 * @returns The fetch spy, restore with `vi.restoreAllMocks()`
 */
export function mockFetch(responses: Record<string, () => Response>) {
    return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
        const url = input instanceof Request ? input.url : String(input);
        const respond = responses[url];
        if (!respond) {
            throw new Error(`Unexpected fetch in test: ${url}`);
        }
        return respond();
    });
}

export const LATEST_RELEASE_URL =
    'https://api.github.com/repos/killeencode/brancato/releases/latest';

export const latestRelease = {
    tag_name: 'v1.0.0',
    assets: [
        {
            name: 'brancato_1.0.0_x64.msi.zip',
            browser_download_url:
                'https://github.com/killeencode/brancato/releases/download/v1.0.0/brancato_1.0.0_x64.msi.zip'
        }
    ],
    body: 'Release notes',
    published_at: '2024-01-01T00:00:00Z'
};
