/**
 * Light bot guard against price scrapers (Martijn, 2026-12-19). Runs in the proxy, so it costs
 * no extra function. It only recognises honest scrapers by their User-Agent: a scraper that
 * pretends to be Chrome gets through. For those, use Vercel Firewall → Bot Protection.
 */
const SEARCH_ENGINES =
  /googlebot|google-inspectiontool|googleother|storebot-google|adsbot-google|bingbot|bingpreview|msnbot|duckduckbot|applebot|yandex|baiduspider|seznambot|petalbot|ecosia|qwantify|facebookexternalhit|twitterbot|linkedinbot|whatsapp|slackbot|telegrambot|discordbot|pinterestbot|lighthouse|chrome-lighthouse|pagespeed|uptimerobot|vercel/i;

// AI search/answer bots (ChatGPT-User, OAI-SearchBot, PerplexityBot, Claude-User…) are allowed by default.
// Set BLOCK_AI_CRAWLERS=true to also block the AI training crawlers below.
const AI_TRAINING = /gptbot|ccbot|claudebot|anthropic-ai|bytespider|google-extended|amazonbot|meta-externalagent|diffbot|omgili|cohere-ai|ai2bot|imagesiftbot|timpibot/i;

const SCRAPERS =
  /curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|colly|java\/|okhttp|apache-httpclient|libwww|lwp-|mechanize|node-fetch|axios|got \(|undici|superagent|headlesschrome|phantomjs|puppeteer|playwright|selenium|webdriver|cypress|splash|httrack|webcopier|teleport|screaming frog|sitesucker|scrapingbee|apify|crawl4ai|firecrawl|zyte|brightdata|php\/|ruby|perl|powershell|postman|insomnia|rest-client|reqwest|guzzle|jsdom/i;

export function isBlockedBot(userAgent: string | null): boolean {
  if (!userAgent || userAgent.length < 10) return true;
  if (SEARCH_ENGINES.test(userAgent)) return false;
  if (process.env.BLOCK_AI_CRAWLERS === "true" && AI_TRAINING.test(userAgent)) return true;
  return SCRAPERS.test(userAgent);
}
