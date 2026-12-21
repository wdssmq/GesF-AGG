import { XMLParser } from 'fast-xml-parser'
import type { CacheEntry, SourceFormat } from './types.ts'

export async function fetchRss(url: string): Promise<string> {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.text()
}

function flatten<T>(value: T | T[] | undefined): T[] {
    if (value === undefined) return []
    return Array.isArray(value) ? value : [value]
}

function text(value: any): string {
    if (value === undefined || value === null) return ''
    const raw = typeof value === 'string' ? value : String(value['#text'] ?? value['@_href'] ?? '')
    if (!/<a\b/i.test(raw)) return raw
    const plain = raw.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, (_, inner) => inner.replace(/<[^>]*>/g, ''))
    return plain.replace(/https?:\/\/[^\s<]+/g, '「🔗 网址需进入原文查看」')
}

export function parseRss(body: string, format: SourceFormat): CacheEntry[] {
    let rows: any[]
    if (format === 'json') {
        rows = (JSON.parse(body) as { items?: any[] }).items ?? []
    } else {
        const doc = new XMLParser({
            ignoreAttributes: false,
            stopNodes: ['*.description', '*.summary', '*.content'],
        }).parse(body) as any
        const root = doc.rss?.channel ?? doc.feed ?? {}
        rows = flatten(root.item ?? root.entry)
    }
    return rows.map((row, i) => ({
        id: text(row.guid ?? row.id ?? String(i)),
        title: text(row.title),
        link: text(row.link ?? row.url),
        summary: text(row.description ?? row.summary ?? row.content),
        published: text(row.pubDate ?? row.updated ?? row.published ?? row.date_published),
    }))
}
