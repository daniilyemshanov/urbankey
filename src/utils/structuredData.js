import { parsePrice, isValidRate } from "./currency.js";
import { SAME_AS, BRAND_NAME, BRAND_ALTERNATE_NAMES } from "./socialLinks.js";

const SITE_ORIGIN = "https://urbankey.uz";
const ORG_PHONE = "+998 78 707 04 47";

export const buildOrganizationJsonLd = () => ({
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${SITE_ORIGIN}/#organization`,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: SITE_ORIGIN,
    telephone: ORG_PHONE,
    logo: `${SITE_ORIGIN}/favicon.png`,
    image: `${SITE_ORIGIN}/image%20(16).webp`,
    areaServed: {
        "@type": "City",
        name: "Tashkent",
    },
    address: {
        "@type": "PostalAddress",
        addressLocality: "Tashkent",
        addressCountry: "UZ",
    },
    sameAs: SAME_AS,
});

// «Имя сайта» для поиска: Google берёт его из WebSite на главной странице.
export const buildWebSiteJsonLd = () => ({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_ORIGIN}/#website`,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: `${SITE_ORIGIN}/`,
    inLanguage: ["ru", "en", "uz"],
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
});

const FAQ_BY_LANG = {
    ru: [
        { q: "Как найти объект через Urban Key?", a: "Используйте наши инструменты поиска, чтобы подобрать недвижимость с учётом ваших требований, бюджета и предпочтений." },
        { q: "Какие документы необходимы для продажи объекта?", a: "Мы расскажем, какие документы нужны для оформления продажи недвижимости быстро и безопасно." },
        { q: "Как обратиться к специалисту Urban Key?", a: "Вы можете связаться с нашей командой любым удобным способом и получить профессиональную консультацию." },
        { q: "Можно ли оформить просмотр через сайт?", a: "Да, вы можете выбрать удобное время и записаться на просмотр понравившегося объекта онлайн." },
        { q: "Помогает ли Urban Key с финансированием?", a: "Мы помогаем разобраться с возможными финансовыми решениями и связываем клиентов с проверенными партнёрами." },
        { q: "Как часто обновляется база объектов?", a: "Информация об объектах регулярно проверяется и обновляется, чтобы показывать актуальные предложения." },
        { q: "Можно ли разместить объект для аренды?", a: "Да, владельцы могут добавить недвижимость для аренды и найти подходящих клиентов через Urban Key." },
    ],
    en: [
        { q: "How can I find properties on Urban Key?", a: "Use our convenient search system to discover homes that fit your preferred location, budget, and personal requirements." },
        { q: "Which documents are required to sell a property through Urban Key?", a: "Check the necessary documents and legal requirements needed to complete your property sale process successfully." },
        { q: "How do I get in touch with an Urban Key specialist?", a: "Contact our professional team through available communication methods and receive guidance tailored to your needs." },
        { q: "Can I arrange a property visit online?", a: "Yes, you can easily request a viewing online and select a convenient date and time." },
        { q: "Does Urban Key help with mortgage solutions?", a: "Our team can help you explore financing opportunities by connecting you with reliable lending partners." },
        { q: "How often are property listings refreshed?", a: "We regularly update available properties so clients can access current listings and accurate details." },
        { q: "Can I advertise my property for rent on Urban Key?", a: "Yes, property owners can publish rental listings and reach people searching for suitable homes." },
    ],
    uz: [
        { q: "Urban Key’da qanday qilib uy qidiraman?", a: "Byudjet, joylashuv va turmush tarziga mos mulklarni topish uchun qulay qidiruv vositalaridan foydalaning." },
        { q: "Uy sotish uchun qanday hujjatlar kerak?", a: "Urban Key orqali mulkni sotish uchun kerak bo‘ladigan hujjatlar bilan tanishing." },
        { q: "Agent bilan qanday bog‘lanaman?", a: "Yordam olish uchun agentlarimiz bilan turli usullarda bog‘lanishingiz mumkin." },
        { q: "Onlayn ko‘rish bron qilish mumkinmi?", a: "Ha, siz istalgan vaqtda onlayn tarzda ko‘rishni bron qilishingiz mumkin." },
        { q: "Ipoteka yordami bormi?", a: "Ipoteka xizmatlarimiz orqali ishonchli moliyaviy hamkorlarni toping." },
        { q: "E’lonlar yangilanadimi?", a: "Eng so‘nggi ma’lumotlar uchun e’lonlar doimiy yangilanib boriladi." },
        { q: "Uyimni ijaraga berish mumkinmi?", a: "Ha, mulk egalari osonlik bilan ijaraga qo‘yishi mumkin." },
    ],
};

export const buildFaqJsonLd = (lang = "ru") => {
    const items = FAQ_BY_LANG[lang] || FAQ_BY_LANG.ru;
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: {
                "@type": "Answer",
                text: a,
            },
        })),
    };
};

export const buildCollectionPageJsonLd = ({ name, description, url, lang = "ru" }) => ({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: lang,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    about: { "@id": `${SITE_ORIGIN}/#organization` },
});

const TEAM_MEMBERS_BY_LANG = {
    ru: [
        { name: "Владислав Емшанов", role: "Руководитель UrbanKey · брокер по коммерческой недвижимости" },
        { name: "Суннат Камилов", role: "Агент по продажам новостроек и вторичной недвижимости" },
        { name: "Маъмуржон Кенжаев", role: "Агент по продажам новостроек и вторичной недвижимости" },
        { name: "Сарвиноз Низамова", role: "Агент по продажам новостроек и вторичной недвижимости" },
        { name: "Игорь Ким", role: "Агент по продажам новостроек и вторичной недвижимости" },
        { name: "Тимур Кадыров", role: "Агент по продажам новостроек и вторичной недвижимости" },
        { name: "Александр Маговский", role: "Агент по недвижимости" },
        { name: "Ирина Емшанова", role: "SMM UrbanKey" },
    ],
    en: [
        { name: "Vladislav Yemshanov", role: "Head of UrbanKey · Commercial Real Estate Broker" },
        { name: "Sunnat Kamilov", role: "New-Build and Resale Property Sales Agent" },
        { name: "Mamurjon Kenjaev", role: "New-Build and Resale Property Sales Agent" },
        { name: "Sarvinoz Nizamova", role: "New-Build and Resale Property Sales Agent" },
        { name: "Igor Kim", role: "New-Build and Resale Property Sales Agent" },
        { name: "Timur Kadyrov", role: "New-Build and Resale Property Sales Agent" },
        { name: "Alexander Magovsky", role: "Real Estate Agent" },
        { name: "Irina Yemshanova", role: "UrbanKey SMM" },
    ],
    uz: [
        { name: "Vladislav Yemshanov", role: "UrbanKey rahbari · tijoriy ko‘chmas mulk brokeri" },
        { name: "Sunnat Komilov", role: "Yangi qurilish va ikkilamchi uy-joy bo‘yicha sotuv agenti" },
        { name: "Ma’murjon Kenjayev", role: "Yangi qurilish va ikkilamchi uy-joy bo‘yicha sotuv agenti" },
        { name: "Sarvinoz Nizamova", role: "Yangi qurilish va ikkilamchi uy-joy bo‘yicha sotuv agenti" },
        { name: "Igor Kim", role: "Yangi qurilish va ikkilamchi uy-joy bo‘yicha sotuv agenti" },
        { name: "Timur Qodirov", role: "Yangi qurilish va ikkilamchi uy-joy bo‘yicha sotuv agenti" },
        { name: "Aleksandr Magovskiy", role: "Ko‘chmas mulk agenti" },
        { name: "Irina Yemshanova", role: "UrbanKey SMM" },
    ],
};

export const buildAboutPageJsonLd = (lang = "ru") => {
    const members = TEAM_MEMBERS_BY_LANG[lang] || TEAM_MEMBERS_BY_LANG.ru;
    return {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        url: `${SITE_ORIGIN}/${lang}/AboutUs`,
        inLanguage: lang,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        mainEntity: {
            "@id": `${SITE_ORIGIN}/#organization`,
            "@type": "RealEstateAgent",
            name: BRAND_NAME,
            employee: members.map((m) => ({
                "@type": "Person",
                name: m.name,
                jobTitle: m.role,
                telephone: ORG_PHONE,
                worksFor: { "@id": `${SITE_ORIGIN}/#organization` },
            })),
        },
    };
};

const SERVICE_COPY = {
    ru: {
        name: "Услуги агентства недвижимости UrbanKey в Ташкенте",
        description: "Подбор квартир, новостроек и коммерческой недвижимости в Ташкенте, оценка объектов, маркетинг, переговоры и сопровождение сделок.",
    },
    en: {
        name: "UrbanKey Real Estate Services in Tashkent",
        description: "Selection of apartments, new builds, and commercial real estate in Tashkent, property valuation, marketing, negotiation, and deal support.",
    },
    uz: {
        name: "Toshkentda UrbanKey ko'chmas mulk xizmatlari",
        description: "Toshkentda kvartiralar, yangi qurilishlar va tijorat obyektlarini tanlash, baholash, marketing, muzokaralar va bitimlarni yuritish.",
    },
};

export const buildServiceJsonLd = (lang = "ru") => {
    const copy = SERVICE_COPY[lang] || SERVICE_COPY.ru;
    return {
        "@context": "https://schema.org",
        "@type": "Service",
        name: copy.name,
        description: copy.description,
        url: `${SITE_ORIGIN}/${lang}/Services`,
        inLanguage: lang,
        serviceType: "RealEstateAgency",
        areaServed: { "@type": "City", name: "Tashkent" },
        provider: { "@id": `${SITE_ORIGIN}/#organization` },
    };
};

export const buildContactPageJsonLd = (lang = "ru") => ({
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${SITE_ORIGIN}/${lang}/ContactUs`,
    inLanguage: lang,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    mainEntity: {
        "@id": `${SITE_ORIGIN}/#organization`,
        "@type": "RealEstateAgent",
        name: BRAND_NAME,
        telephone: ORG_PHONE,
        areaServed: { "@type": "City", name: "Tashkent" },
    },
});

export const buildBreadcrumbJsonLd = (items, lang) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.path === "/" ? `${SITE_ORIGIN}/${lang}` : `${SITE_ORIGIN}/${lang}${item.path.replace(/\/+$/, "")}`,
    })),
});

const buildOffer = (rawPrice, rate) => {
    const parsed = parsePrice(rawPrice);
    if (!parsed || parsed.perSqm) return undefined;

    if (parsed.currency === "UZS") {
        return { "@type": "Offer", price: parsed.amount, priceCurrency: "UZS" };
    }

    if (!isValidRate(rate)) return undefined;
    return { "@type": "Offer", price: Math.round(parsed.amount * rate), priceCurrency: "UZS" };
};

const buildListing = ({ name, description, url, images, price, rate }) => {
    const data = {
        "@context": "https://schema.org",
        "@type": "RealEstateListing",
        name,
        description,
        url,
    };
    if (Array.isArray(images) && images.length > 0) data.image = images;
    const offers = buildOffer(price, rate);
    if (offers) data.offers = offers;
    return data;
};

export const buildResidenceJsonLd = ({ villa, lang, url, rate }) =>
    buildListing({
        name: villa?.title?.[lang] || villa?.title?.ru,
        description: villa?.about?.[lang] || villa?.about?.ru,
        url,
        images: villa?.images,
        price: villa?.price,
        rate,
    });

export const buildCommercialJsonLd = ({ page, lang, url, rate }) =>
    buildListing({
        name: page?.title?.[lang] || page?.title?.ru,
        description: page?.about?.[lang] || page?.about?.ru,
        url,
        images: page?.images,
        price: page?.price,
        rate,
    });
