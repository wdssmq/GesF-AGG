import type { CacheEntry } from './types.ts'

const HEADERS = { 'User-Agent': 'gesf-fetcher' }

export async function fetchGithub(url: string): Promise<any[]> {
    const user = url.split('/').filter(Boolean).pop() ?? ''
    const res = await fetch(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&direction=desc&per_page=30`, {
        headers: HEADERS,
        signal: AbortSignal.timeout(12000),
    })
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    return (await res.json()) as any[]
}

export async function parseGithub(repos: any[]): Promise<CacheEntry[]> {
    return repos.map((repo) => ({
        id: String(repo.id),
        title: repo.full_name as string,
        link: repo.html_url as string,
        summary: (repo.description as string | null) ?? '',
        published: (repo.pushed_at as string) ?? '',
    }))
}
