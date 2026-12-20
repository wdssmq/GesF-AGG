import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))
const dataDir = fileURLToPath(new URL('../data', import.meta.url))
const fetcherDir = fileURLToPath(new URL('../fetcher', import.meta.url))

const site = 'https://agg.wdssmq.com/'
const description = '咸鱼纪要丨diu 协会活动记录'

// https://astro.build/config
export default defineConfig({
    site,
    vite: {
        define: {
            'import.meta.env.SITE_DESC': JSON.stringify(description),
        },
        plugins: [
            tailwindcss(),
        ],
        resolve: {
            alias: [
                { find: '@site/src', replacement: srcDir },
                { find: /^@data\//, replacement: `${dataDir}/` },
                { find: /^@fetcher\//, replacement: `${fetcherDir}/` },
                { find: /^@\//, replacement: `${srcDir}/` },
            ],
        },
    },
})
