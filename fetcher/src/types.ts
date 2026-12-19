export type SourceFormat = 'rss' | 'atom' | 'json' | 'github_events' | 'cnb_repos' | 'zbp_apps'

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

/** 周报分组：按来源汇总，条目在组内保持时间倒序 */
export interface WeeklyGroup {
    sourceId: string
    title: string
    sourceUrl: string
    entries: CacheEntry[]
}

/** 按周汇总数据，由写入端控制更新周期，site 侧只读并输出为 feed 中唯一条目 */
export interface WeeklyDigest {
    week: string
    id: string
    title: string
    link: string
    published: string
    updated: string
    groups: WeeklyGroup[]
}
