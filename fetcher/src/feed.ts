import { mkdir } from 'node:fs/promises'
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
            const oldFeed = await loadCache(path)
            const feed: FeedFile = {
                sourceId: source.id,
                title: source.title,
                updated: new Date().toISOString(),
                entries: accumulate(cache.entries, oldFeed, config.limit),
            }
            await writeJson(path, feed)
            console.log(`[OK] ${source.id}: feed 累计 ${feed.entries.length} 条`)
        }
    }
}

await main()
