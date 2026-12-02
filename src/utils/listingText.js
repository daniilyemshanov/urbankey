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

export function formatNumericRooms(raw, lang = "ru") {
    const val = String(raw ?? "").trim();
    if (!val) return "";
    if (!/^\d+$/.test(val)) return val;
    const n = Number(val);
    if (lang === "en") return `${n} ${n === 1 ? "room" : "rooms"}`;
    if (lang === "uz") return `${n} xona`;
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} комната`;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return `${n} комнаты`;
    return `${n} комнат`;
}

export function buildTelegramPropertyHref({ prefix, title = "", pageUrl = "" }) {
    const parts = [prefix, title && title !== "—" ? title : ""].filter(Boolean).join(" ");
    const fullText = pageUrl ? `${parts}\n${pageUrl}` : parts;
    return `https://t.me/VladislavBroker?text=${encodeURIComponent(fullText)}`;
}

export function isMobileCardViewport() {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(max-width: 768px)").matches
        : false;
}

export function handleMobileCardClick(event, navigate, to, onBeforeNavigate) {
    if (!to || !isMobileCardViewport()) return;
    if (event?.target?.closest?.("a, button, input, select, textarea, [role='button']")) return;
    if (typeof onBeforeNavigate === "function") onBeforeNavigate();
    navigate(to);
}

export function sanitizePostgrestSearch(raw) {
    return String(raw ?? "")
        .replace(/[,.()\\*%_'";]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80);
}
