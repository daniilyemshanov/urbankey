import React from 'react'
import Elevate from '../components/Elevate'
import Unlock from '../components/Unlock'
import Effortless from '../components/Effortless'
import Smart from '../components/Smart'
import Footer from '../components/Footer'
import Seo from '../components/Seo'
import { useTranslation } from 'react-i18next'
import { buildServiceJsonLd } from '../utils/structuredData'

const Services = () => {
  const { t, i18n } = useTranslation();
  return (
    <>
      <Seo
        title={t("seoServicesTitle")}
        description={t("seoServicesDescription")}
        jsonLd={[buildServiceJsonLd(i18n.language)]}
      />
      <Elevate />
      <Unlock />
      <Effortless />
      <Smart />
      <Footer />
    </>
  )
}

export default Services