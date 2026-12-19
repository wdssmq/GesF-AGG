import type { APIRoute } from 'astro'
import { generateFeed, type Feed } from '@bliztek/feed-generator'
import { loadWeekly, renderWeeklyContent } from '@site/src/data/load.ts'

export const GET: APIRoute = async () => {
    const digest = await loadWeekly()
    const feed: Feed = {
        title: '咸鱼速报',
        link: digest?.link ?? 'https://github.com/wdssmq/GesF-AGG/',
        description: '咸鱼纪要丨diu 协会活动记录',
        language: 'zh-CN',
        updated: digest?.updated,
        feedLinks: { atom: '/rss.xml' },
        items: digest
            ? [{
                id: digest.id,
                title: digest.title,
                content: renderWeeklyContent(digest),
                date: digest.published,
                extensions: { xmlElements: [{ tag: 'link', children: [digest.link] }] },
            }]
            : [],
    }
    const xml = generateFeed(feed, 'rss')
    return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
