import type { CacheEntry, FeedFile, WeeklyDigest, WeeklyGroup } from './types.ts'
import { DATA_DIR, loadCache, loadConfig, writeJson } from './lib/lib.ts'

const FEED_DIR = new URL('feed/', DATA_DIR)
const WEEKLY_PATH = new URL('weekly.json', DATA_DIR)
const SITE_URL = process.env.GESF_SITE_URL ?? 'https://github.com/wdssmq/GesF-AGG'
const LIMIT = 15

interface Row extends CacheEntry {
    group: WeeklyGroup
}

function pad(value: number): string {
    return String(value).padStart(2, '0')
}

/** 以周一为起点计算 ISO 周，跨周时才能触发新一期汇总 */
function isoWeek(date: Date): string {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
    return `${d.getUTCFullYear()}-W${pad(week)}`
}

function weekStart(date: Date): string {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
    d.setUTCDate(d.getUTCDate() - (d.getUTCDay() || 7) + 1)
    return d.toISOString()
}

function toTimestamp(value: string): number {
    const time = Date.parse(value)
    return Number.isNaN(time) ? 0 : time
}

/** 全局取最新 15 条，再按来源归组，组内保持时间倒序 */
function groupLatest(rows: Row[]): WeeklyGroup[] {
    const top = rows.sort((a, b) => toTimestamp(b.published) - toTimestamp(a.published)).slice(0, LIMIT)
    const groups: WeeklyGroup[] = []
    const index = new Map<string, WeeklyGroup>()
    for (const row of top) {
        let group = index.get(row.group.sourceId)
        if (!group) {
            group = { ...row.group, entries: [] }
            index.set(row.group.sourceId, group)
            groups.push(group)
        }
        group.entries.push({
            id: row.id,
            title: row.title,
            link: row.link,
            summary: row.summary,
            published: row.published,
        })
    }
    return groups
}

async function main(): Promise<void> {
    const now = new Date()
    const week = isoWeek(now)
    const old = await loadCache(WEEKLY_PATH) as WeeklyDigest | null
    if (old?.week === week) {
        console.log(`[OK] weekly: ${week} 本周已生成，跳过`)
        return
    }

    const config = await loadConfig()
    const rows: Row[] = []
    for (const group of config.groups) {
        for (const source of group.sources) {
            const feed = await loadCache(new URL(`${source.id}.json`, FEED_DIR)) as FeedFile | null
            if (!feed) continue
            const owner: WeeklyGroup = {
                sourceId: feed.sourceId,
                title: feed.title,
                sourceUrl: feed.sourceUrl,
                entries: [],
            }
            rows.push(...feed.entries.map(entry => ({ ...entry, group: owner })))
        }
    }
    const groups = groupLatest(rows)
    const digest: WeeklyDigest = {
        week,
        id: `${now.getUTCFullYear()}:weekly-${week}`,
        title: `咸鱼速报 · ${week}`,
        link: `${SITE_URL}/`,
        published: weekStart(now),
        updated: now.toISOString(),
        groups,
    }
    await writeJson(WEEKLY_PATH, digest)
    const total = groups.reduce((sum, g) => sum + g.entries.length, 0)
    console.log(`[OK] weekly: 已生成 ${week}（${total} 条 / ${groups.length} 来源）`)
}

await main()
