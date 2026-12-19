import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import process from 'node:process'
import type { FeedFile, SourceConfig, WeeklyDigest } from '@fetcher/src/types.ts'
export { escapeXml, renderWeeklyContent } from '@site/src/data/weekly-content.tsx'

const ROOT = basename(process.cwd()) === 'site' ? '..' : '.'
const CONFIG = resolve(ROOT, 'fetcher/sources.conf.json')
const FEED_DIR = resolve(ROOT, 'data/feed')
const WEEKLY = resolve(ROOT, 'data/weekly.json')

export interface GroupedFeed {
    id: string
    title: string
    sources: FeedFile[]
}

export async function loadSourceConfig(): Promise<SourceConfig> {
    return JSON.parse(await readFile(CONFIG, 'utf8')) as SourceConfig
}

export async function loadFeed(id: string): Promise<FeedFile | null> {
    try {
        return JSON.parse(await readFile(resolve(FEED_DIR, `${id}.json`), 'utf8')) as FeedFile
    } catch {
        return null
    }
}

export async function loadWeekly(): Promise<WeeklyDigest | null> {
    try {
        return JSON.parse(await readFile(WEEKLY, 'utf8')) as WeeklyDigest
    } catch {
        return null
    }
}

export async function getGroupedFeeds(): Promise<GroupedFeed[]> {
    const config = await loadSourceConfig()
    const groups: GroupedFeed[] = []
    for (const group of config.groups) {
        const sources: FeedFile[] = []
        for (const source of group.sources) {
            const feed = await loadFeed(source.id)
            if (feed) sources.push(feed)
        }
        groups.push({ id: group.id, title: group.title, sources })
    }
    return groups
}
