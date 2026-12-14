import { readFile } from 'node:fs/promises'
import type { FeedFile, SourceConfig } from '../../../fetcher/src/types.ts'

const CONFIG = new URL('../../../fetcher/sources.conf.json', import.meta.url)
const FEED_DIR = new URL('../../../data/feed/', import.meta.url)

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
        return JSON.parse(await readFile(new URL(`${id}.json`, FEED_DIR), 'utf8')) as FeedFile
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
