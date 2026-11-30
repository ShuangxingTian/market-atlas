import fs from 'node:fs'

const data = JSON.parse(fs.readFileSync('data/companies.research.json', 'utf8'))
const companies = [...data.aShareCompanies, ...data.industryReferences]
const urls = [...new Set(companies.flatMap((company) => company.sources.map((source) => source.url)))]
const results = []
let cursor = 0

async function worker() {
  while (cursor < urls.length) {
    const index = cursor++
    const url = urls[index]
    try {
      const response = await fetch(url, {
        headers: { Range: 'bytes=0-0', 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(15000),
      })
      await response.body?.cancel()
      results[index] = { url, status: response.status }
    } catch (error) {
      results[index] = { url, error: error instanceof Error ? error.message : String(error) }
    }
  }
}

await Promise.all(Array.from({ length: 8 }, worker))
const ok = results.filter((item) => item.status >= 200 && item.status < 400)
const blocked = results.filter((item) => [401, 403, 405, 429].includes(item.status))
const failed = results.filter((item) => !ok.includes(item) && !blocked.includes(item))
console.log(JSON.stringify({
  companies: companies.length,
  uniqueUrls: urls.length,
  reachable: ok.length,
  accessRestricted: blocked.length,
  needsReview: failed,
}, null, 2))
if (failed.some((item) => item.status === 404 || item.status === 410)) process.exitCode = 1
