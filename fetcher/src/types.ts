export type SourceFormat = 'rss' | 'atom' | 'json' | 'github_events' | 'cnb_repos'

export interface SourceItem {
    id: string
    title: string
    url: string
    homepage?: string
    format: SourceFormat
}

export interface SourceGroup {
    id: string
    title: string
    sources: SourceItem[]
}

export interface SourceConfig {
    limit: number
    intervalHours: number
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

/** 累计去重后的 feed，在 cache 基础上记录来源主页链接，按来源独立成文件 */
export interface FeedFile extends SourceCache {
    sourceUrl: string
}
