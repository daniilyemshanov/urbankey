import Connect from '../components/Connect'
import Footer from '../components/Footer'
import Get from '../components/Get'
import World from '../components/World'
import Seo from '../components/Seo'
import { useTranslation } from 'react-i18next'
import { buildContactPageJsonLd } from '../utils/structuredData'

const ContactUs = () => {
  const { t, i18n } = useTranslation();
  return (
    <>
      <Seo
        title={t("seoContactTitle")}
        description={t("seoContactDescription")}
        jsonLd={[buildContactPageJsonLd(i18n.language)]}
      />
      <Get />
      <Connect />
      <World />
      <Footer />
    </>
  )
}

export default ContactUs