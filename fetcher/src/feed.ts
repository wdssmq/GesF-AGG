import { mkdir } from 'node:fs/promises'
import { conf } from './conf.ts'
import { writeFeed } from './lib/db.ts'
import { DATA_DIR, loadCache, loadConfig, writeJson } from './lib/lib.ts'
import type { CacheEntry, FeedFile } from './types.ts'

const CACHE_DIR = new URL('cache/', DATA_DIR)
const FEED_DIR = new URL('feed/', DATA_DIR)

function accumulate(fresh: CacheEntry[], old: FeedFile | null, limit: number): CacheEntry[] {
    const seen = new Set<string>()
    const out: CacheEntry[] = []
    for (const row of [...fresh, ...(old?.entries ?? [])]) {
        const key = row.link || row.id
        if (seen.has(key)) continue
        seen.add(key)
        out.push(row)
    }
    return out.slice(0, limit)
}

function trimSummary(summary: string): string {
    const at = summary.indexOf('<!--more-->')
    return at === -1 ? summary : summary.slice(0, at).trimEnd()
}

function sameEntries(a: CacheEntry[], b: CacheEntry[]): boolean {
    if (a.length !== b.length) return false
    return a.every((row, index) => {
        const prev = b[index]
        return row.id === prev.id
            && row.title === prev.title
            && row.link === prev.link
            && row.summary === prev.summary
            && row.published === prev.published
    })
}

async function main(): Promise<void> {
    const config = await loadConfig()
    await mkdir(FEED_DIR, { recursive: true })
    for (const group of config.groups) {
        for (const source of group.sources) {
            const cache = await loadCache(new URL(`${source.id}.json`, CACHE_DIR))
            if (!cache) {
                console.warn(`[!!] ${source.id}: 无缓存，跳过`)
                continue
            }
            const path = new URL(`${source.id}.json`, FEED_DIR)
            const oldFeed = await loadCache(path) as FeedFile | null
            const sourceUrl = source.homepage ?? source.url
            const entries = accumulate(cache.entries, oldFeed, config.limit)
                .map(row => ({ ...row, summary: trimSummary(row.summary) }))
            if (oldFeed && oldFeed.sourceUrl === sourceUrl && sameEntries(entries, oldFeed.entries)) {
                console.log(`[OK] ${source.id}: feed 无变化，跳过写入（${entries.length} 条）`)
                continue
            }
            const feed: FeedFile = {
                sourceId: source.id,
                title: source.title,
                sourceUrl,
                updated: new Date().toISOString(),
                entries,
            }
            await writeJson(path, feed)
            console.log(`[OK] ${source.id}: feed 累计 ${feed.entries.length} 条`)
            if (conf.useDb) await writeFeed(source, group.id, feed)
        }
    }
}

await main()
