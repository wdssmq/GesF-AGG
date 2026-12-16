import { conf } from '../conf.ts'
import type { FeedFile, SourceCache, SourceItem } from '../types.ts'

const TIMEOUT = 15_000

async function api(path: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers)
    headers.set('Content-Type', 'application/json')
    headers.set('Authorization', `Bearer ${conf.dbToken}`)
    const res = await fetch(`${conf.dbUrl}${path}`, {
        ...init,
        headers,
        signal: AbortSignal.timeout(TIMEOUT),
    })
    if (!res.ok) throw new Error(`GesF-DB ${res.status}: ${path}`)
    return res
}

export async function getRemoteCache(sourceId: string): Promise<SourceCache | null> {
    try {
        const res = await api(`/v1/state/${sourceId}-cache`)
        const body = await res.json() as { data?: SourceCache | null }
        return body.data ?? null
    } catch (err) {
        console.warn(`[!!] ${sourceId}: 远程 cache 读取失败 - ${(err as Error).message}`)
        return null
    }
}

export async function putRemoteCache(sourceId: string, cache: SourceCache): Promise<void> {
    try {
        await api(`/v1/state/${sourceId}-cache`, {
            method: 'PUT',
            body: JSON.stringify({ value: cache }),
        })
        console.log(`[OK] ${sourceId}: 远程 cache 已同步`)
    } catch (err) {
        console.warn(`[!!] ${sourceId}: 远程 cache 写入失败 - ${(err as Error).message}`)
    }
}

export async function writeFeed(source: SourceItem, category: string, feed: FeedFile): Promise<void> {
    try {
        await api('/v1/sources', {
            method: 'POST',
            body: JSON.stringify({
                id: source.id,
                title: source.title,
                homepage: source.homepage ?? source.url,
                category,
                format: source.format,
            }),
        })
        await api('/v1/entries:batch', {
            method: 'POST',
            body: JSON.stringify({
                sourceId: source.id,
                entries: feed.entries.map(row => ({
                    entryKey: row.id,
                    title: row.title,
                    link: row.link,
                    summary: row.summary,
                    published: row.published,
                })),
            }),
        })
        console.log(`[OK] ${source.id}: feed 已写入 DB`)
    } catch (err) {
        console.warn(`[!!] ${source.id}: feed 写入 DB 失败 - ${(err as Error).message}`)
    }
}
