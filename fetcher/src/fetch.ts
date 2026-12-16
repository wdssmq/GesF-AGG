import { mkdir } from 'node:fs/promises'
import { conf } from './conf.ts'
import { getRemoteCache, putRemoteCache } from './lib/db.ts'
import { fetchCnb, parseCnb } from './fetch-cnb.ts'
import { fetchGithub, parseGithub } from './fetch-github.ts'
import { DATA_DIR, isCacheExpired, loadCache, loadConfig, writeJson } from './lib/lib.ts'
import { fetchRss, parseRss } from './fetch-rss.ts'
import { fetchZbp, parseZbp } from './fetch-zbp.ts'
import type { CacheEntry, SourceCache, SourceItem } from './types.ts'

const CACHE_DIR = new URL('cache/', DATA_DIR)

async function fetchEntries(source: SourceItem): Promise<CacheEntry[]> {
    if (source.format === 'github_events') {
        return parseGithub(await fetchGithub(source.url))
    }
    if (source.format === 'cnb_repos') {
        return parseCnb(await fetchCnb(source.url))
    }
    if (source.format === 'zbp_apps') {
        return parseZbp(await fetchZbp(source.url))
    }
    return parseRss(await fetchRss(source.url), source.format)
}

async function main(): Promise<void> {
    const config = await loadConfig()
    await mkdir(CACHE_DIR, { recursive: true })
    for (const group of config.groups) {
        for (const source of group.sources) {
            const path = new URL(`${source.id}.json`, CACHE_DIR)
            let previous = await loadCache(path)
            if (!previous && conf.useDb) {
                previous = await getRemoteCache(source.id)
                if (previous) console.log(`[i] ${source.id}: 远程 cache 命中`)
            }
            if (previous && !isCacheExpired(previous, conf.intervalMinutes)) {
                console.log(`[i] ${source.id}: cache 未过期，跳过`)
                continue
            }
            let rows: CacheEntry[] | null = null
            try {
                rows = await fetchEntries(source)
            } catch (err) {
                console.warn(`[!!] ${source.id}: ${(err as Error).message}`)
            }
            if (rows === null) {
                if (previous) console.warn(`    沿用旧缓存：${previous.entries.length} 条`)
                continue
            }
            const cache: SourceCache = {
                sourceId: source.id,
                title: source.title,
                updated: new Date().toISOString(),
                entries: rows,
            }
            await writeJson(path, cache)
            console.log(`[OK] ${source.id}: 拉取 ${rows.length} 条`)
            if (conf.useDb) await putRemoteCache(source.id, cache)
        }
    }
    console.log(`-----------`)
}

await main()
