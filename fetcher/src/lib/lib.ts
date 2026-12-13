import { readFile, writeFile } from 'node:fs/promises'
import type { SourceCache, SourceConfig } from '../types.ts'

const CONFIG = new URL('../../sources.conf.json', import.meta.url)
export const DATA_DIR = new URL('../../../data/', import.meta.url)

export async function loadConfig(): Promise<SourceConfig> {
    return JSON.parse(await readFile(CONFIG, 'utf8')) as SourceConfig
}

export async function loadCache(path: URL): Promise<SourceCache | null> {
    try {
        return JSON.parse(await readFile(path, 'utf8')) as SourceCache
    } catch {
        return null
    }
}

export async function writeJson(path: URL, data: unknown): Promise<void> {
    await writeFile(path, `${JSON.stringify(data, null, 4)}\n`)
}
