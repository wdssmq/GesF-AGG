export const conf = {
    useDb: process.env.GESF_DB_ENABLED === '1',
    dbUrl: process.env.GESF_DB_URL ?? 'http://127.0.0.1:8787',
    dbToken: process.env.GESF_DB_TOKEN ?? '',
    cnbToken: process.env.CNB_TOKEN ?? '',
    intervalMinutes: Number(process.env.GESF_INTERVAL_MINUTES ?? 60),
}
