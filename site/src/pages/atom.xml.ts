import type { APIRoute } from 'astro'
import { generateFeed, type Feed } from '@bliztek/feed-generator'
import { loadWeekly, renderWeeklyContent } from '@site/src/data/load.ts'

export const GET: APIRoute = async () => {
    const digest = await loadWeekly()
    const feed: Feed = {
        title: '咸鱼速报',
        link: digest?.link ?? 'https://github.com/wdssmq/GesF-AGG/',
        id: '2026:weekly-feed',
        description: '咸鱼纪要丨diu 协会活动记录',
        updated: digest?.updated,
        feedLinks: { atom: '/atom.xml' },
        items: digest
            ? [{
                id: digest.id,
                title: digest.title,
                link: digest.link,
                content: renderWeeklyContent(digest),
                date: digest.published,
                updated: digest.updated,
            }]
            : [],
    }
    const xml = generateFeed(feed, 'atom')
    return new Response(xml, { headers: { 'content-type': 'application/atom+xml; charset=utf-8' } })
}
