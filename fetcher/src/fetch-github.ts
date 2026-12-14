import type { CacheEntry } from './types.ts'

const HEADERS = { 'User-Agent': 'gesf-fetcher' }

export async function fetchGithub(url: string): Promise<any[]> {
    const user = url.split('/').filter(Boolean).pop() ?? ''
    const res = await fetch(`https://api.github.com/users/${user}/events`, {
        headers: HEADERS,
        signal: AbortSignal.timeout(12000),
    })
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    return (await res.json()) as any[]
}

async function fetchRepoDescription(repo: string): Promise<string> {
    try {
        const res = await fetch(`https://api.github.com/repos/${repo}`, {
            headers: HEADERS,
            signal: AbortSignal.timeout(12000),
        })
        if (!res.ok) return ''
        const data = (await res.json()) as { description?: string | null }
        return data.description ?? ''
    } catch {
        return ''
    }
}

export async function parseGithub(events: any[]): Promise<CacheEntry[]> {
    const pushes = events.filter((e) => e.type === 'PushEvent' && e.repo?.name)
    const repos = [...new Set(pushes.map((e) => e.repo.name as string))]
    const descriptions = new Map(
        await Promise.all(repos.map(async (repo) => [repo, await fetchRepoDescription(repo)] as const)),
    )
    return pushes.map((e) => {
        const repo = e.repo.name as string
        return {
            id: String(e.id),
            title: repo,
            link: `https://github.com/${repo}`,
            summary: descriptions.get(repo) || e.payload?.commits?.[0]?.message || '',
            published: e.created_at ?? '',
        }
    })
}
