import type { CacheEntry } from './types.ts'

export async function fetchGithub(url: string): Promise<any[]> {
    const user = url.split('/').filter(Boolean).pop() ?? ''
    const res = await fetch(`https://api.github.com/users/${user}/events`, {
        headers: { 'User-Agent': 'gesf-fetcher' },
        signal: AbortSignal.timeout(12000),
    })
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    return (await res.json()) as any[]
}

export function parseGithub(events: any[]): CacheEntry[] {
    return events
        .filter((e) => e.type === 'PushEvent' && e.repo?.name)
        .map((e) => ({
            id: String(e.id),
            title: e.repo.name as string,
            link: `https://github.com/${e.repo.name}`,
            summary: e.payload?.commits?.[0]?.message ?? '',
            published: e.created_at ?? '',
        }))
}
