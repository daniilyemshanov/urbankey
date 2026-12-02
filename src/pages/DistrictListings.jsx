import { useParams } from "react-router-dom";
import Catalog from "../components/Catalog";
import DistrictLinks from "../components/DistrictLinks";
import Footer from "../components/Footer";
import Seo from "../components/Seo";
import NotFound from "./Error";
import { isSupportedLang, DEFAULT_LANG } from "../utils/lang";
import { districtKeyFromSlug, getDistrictPage, districtBasePath } from "../utils/districtPages";
import { districtLabel } from "../utils/districts";
import { buildCollectionPageJsonLd, buildBreadcrumbJsonLd } from "../utils/structuredData";
import { useTranslation } from "react-i18next";
import s from "./DistrictListings.module.css";

const DistrictListings = ({ kind }) => {
    const { t } = useTranslation();
    const { lang: rawLang, district } = useParams();
    const lang = isSupportedLang(rawLang) ? rawLang : DEFAULT_LANG;

    const key = districtKeyFromSlug(district);
    const page = key ? getDistrictPage(kind, key, lang) : null;

    if (!page) return <NotFound />;

    const basePath = districtBasePath(kind, key);

    return (
        <>
            <Seo
                title={page.title}
                description={page.description}
                jsonLd={[
                    buildCollectionPageJsonLd({
                        name: page.title,
                        description: page.description,
                        url: `https://urbankey.uz/${lang}${basePath}`,
                        lang,
                    }),
                    buildBreadcrumbJsonLd(
                        [
                            { name: "UrbanKey", path: "/" },
                            { name: t("properties"), path: "/Properties" },
                            { name: districtLabel(key, lang), path: basePath },
                        ],
                        lang
                    ),
                ]}
            />

            <header className={s.header}>
                <h1>{page.h1}</h1>
                {page.intro.split(/\n+/).map((text, i) => (
                    <p key={i}>{text}</p>
                ))}
            </header>

            <Catalog
                presetCategory={kind === "commercial" ? "commercial" : "residential"}
                presetKind={kind}
                presetDistrict={key}
            />

            <DistrictLinks lang={lang} currentKey={key} currentKind={kind} />
            <Footer />
        </>
    );
};

export default DistrictListings;
