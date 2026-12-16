import { conf } from './conf.ts'
import type { CacheEntry } from './types.ts'

const API = 'https://api.cnb.cool'
const HEADERS = {
    Accept: 'application/json',
    'User-Agent': 'gesf-fetcher',
}

interface CnbRepo {
    id?: string
    path: string
    web_url: string
    description?: string | null
    last_updated_at?: string
    updated_at?: string
    created_at?: string
}

export async function fetchCnb(url: string): Promise<CnbRepo[]> {
    const token = conf.cnbToken
    if (!token) throw new Error('CNB_TOKEN 未配置')
    const user = url.split('/').filter(Boolean).pop() ?? ''
    const res = await fetch(
        `${API}/users/${user}/repos?page=1&page_size=50&filter_type=public&order_by=last_updated_at&desc=true`,
        {
            headers: { ...HEADERS, Authorization: `Bearer ${token}` },
            signal: AbortSignal.timeout(12000),
        },
    )
    if (!res.ok) throw new Error(`CNB API ${res.status}`)
    return (await res.json()) as CnbRepo[]
}

export function parseCnb(repos: CnbRepo[]): CacheEntry[] {
    return repos.map(repo => ({
        id: repo.id || repo.path,
        title: repo.path,
        link: repo.web_url,
        summary: repo.description ?? '',
        published: repo.last_updated_at ?? repo.updated_at ?? repo.created_at ?? '',
    }))
}
