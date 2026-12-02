// Очистка описаний объектов от шаблонных хвостов Telegram/ИИ-импорта и лишних точек.

const SITE_TAIL_RE = /(?:^|\n|\s)(?:наш\s+сайт|наш\s+канал|подробнее\s+на\s+сайте|website|our\s+site|saytimiz)\s*:?\s*(?:https?:\/\/)?(?:www\.)?urbankey\.uz[^\n]*/giu;
const BARE_URL_LINE_RE = /(?:^|\n)\s*(?:https?:\/\/)?(?:www\.)?(?:urbankey\.uz|t\.me\/[a-z0-9_]+)\s*(?=\n|$)/giu;
const READY_TENANT_BOILERPLATE_RE = /(?:^|\n|\s)есть\s+готовый\s+клиент\s+на\s+долгосрочную\s+аренду\s+по\s+\$?\s*\d[\d\s,.]*\$?\.?\s*/giu;

export function cleanListingDescription(text) {
    if (text == null) return "";
    let out = String(text)
        .replace(/\r/g, "")
        .replace(SITE_TAIL_RE, " ")
        .replace(BARE_URL_LINE_RE, "\n")
        .replace(READY_TENANT_BOILERPLATE_RE, " ")
        .replace(/\.{4,}/g, "...")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

    return out;
}
