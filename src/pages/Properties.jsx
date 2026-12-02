import React from 'react'
import Find from '../components/Find'
import Catalog from '../components/Catalog'
import Footer from '../components/Footer'
import Seo from '../components/Seo'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import DistrictLinks from '../components/DistrictLinks'
import { isSupportedLang, DEFAULT_LANG } from '../utils/lang'
import { buildCollectionPageJsonLd, buildBreadcrumbJsonLd } from '../utils/structuredData'


const Properties = () => {
  const { t } = useTranslation();
  const { lang: rawLang } = useParams();
  const lang = isSupportedLang(rawLang) ? rawLang : DEFAULT_LANG;
  const title = t("seoPropertiesTitle");
  const description = t("seoPropertiesDescription");
  return (
    <>
      <Seo
        title={title}
        description={description}
        jsonLd={[
          buildCollectionPageJsonLd({
            name: title,
            description,
            url: `https://urbankey.uz/${lang}/Properties`,
            lang,
          }),
          buildBreadcrumbJsonLd(
            [
              { name: "UrbanKey", path: "/" },
              { name: t("properties"), path: "/Properties" },
            ],
            lang
          ),
        ]}
      />
      <Find />
      <Catalog />
      <DistrictLinks lang={lang} />
      <Footer />
    </>
  )
}

export default Properties