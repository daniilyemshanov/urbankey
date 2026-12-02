import { Suspense } from 'react'
import Hero from '../components/Hero'
import Seo from '../components/Seo'
import { useTranslation } from 'react-i18next'
import { buildOrganizationJsonLd, buildWebSiteJsonLd, buildFaqJsonLd } from '../utils/structuredData'
import { lazyWithRetry } from '../utils/lazyWithRetry'

const HomeSections = lazyWithRetry(() => import('../components/HomeSections'))

const Home = () => {
    const { t, i18n } = useTranslation();
    return (
        <>
            <Seo
                title={t("seoHomeTitle")}
                description={t("seoHomeDescription")}
                jsonLd={[buildOrganizationJsonLd(), buildWebSiteJsonLd(), buildFaqJsonLd(i18n.language)]}
            />
            <Hero />
            <Suspense fallback={null}>
                <HomeSections />
            </Suspense>
        </>
    )
}

export default Home