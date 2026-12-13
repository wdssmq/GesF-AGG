export type SourceFormat = 'rss' | 'atom' | 'json' | 'github_events'

export interface SourceItem {
    id: string
    title: string
    url: string
    format: SourceFormat
}

export interface SourceGroup {
    id: string
    title: string
    sources: SourceItem[]
}

export interface SourceConfig {
    limit: number
    groups: SourceGroup[]
}

export interface CacheEntry {
    id: string
    title: string
    link: string
    summary: string
    published: string
}

export interface SourceCache {
    sourceId: string
    title: string
    updated: string
    entries: CacheEntry[]
}

/** 累计去重后的 feed，结构与 cache 相同，按来源独立成文件 */
export type FeedFile = SourceCache
