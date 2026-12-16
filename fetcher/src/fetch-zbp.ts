import type { CacheEntry } from './types.ts'

const HEADERS = { 'User-Agent': 'gesf-fetcher' }

async function getText(url: string): Promise<string> {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
    return res.text()
}

function decode(value: string): string {
    return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').trim()
}

async function fetchPublished(link: string): Promise<string> {
    try {
        const raw = (await getText(link)).match(/更新日期<\/span>: <span class="value">([\d-]+ [\d:]+)/)?.[1]
        return raw ? `${raw.replace(' ', 'T')}+08:00` : ''
    } catch {
        return ''
    }
}

export async function fetchZbp(url: string): Promise<string> {
    return getText(url)
}

export async function parseZbp(html: string): Promise<CacheEntry[]> {
    const blocks = [...html.matchAll(/<article class="app-intro app-intro-phpplugin">([\s\S]*?)<\/article>/g)]
    const entries = blocks.map((m) => {
        const block = m[1]
        const id = block.match(/href="https:\/\/app\.zblogcn\.com\/\?id=(\d+)"/)?.[1] ?? ''
        return {
            id: `zbp-${id}`,
            title: decode(block.match(/<h3>\[PHP\]\s*([\s\S]*?)<\/h3>/)?.[1] ?? ''),
            link: `https://app.zblogcn.com/?id=${id}`,
            summary: decode(block.match(/<p title="([\s\S]*?)">/)?.[1] ?? ''),
            published: '',
        }
    }).filter(item => item.id !== 'zbp-')
    if (entries.length === 0) throw new Error('列表解析结果为空，正则可能失效')
    await Promise.all(entries.map(async item => { item.published = await fetchPublished(item.link) }))
    return entries
}
