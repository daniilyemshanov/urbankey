import s from './Property.module.css'

import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { useCurrency } from "../context/CurrencyContext"
import { formatPriceIn } from "../utils/currency"
import { roomsLabel } from "../utils/rooms"
import { hasValue } from "../utils/hasValue"

import { Swiper, SwiperSlide } from "swiper/react"
import { Navigation, Pagination, Autoplay } from "swiper/modules"

import "swiper/css"
import "swiper/css/navigation"
import "swiper/css/pagination"

import { useState } from "react"
import { Send } from "lucide-react"





import GalleryModal from "./GalleryModal"
import { cleanListingDescription, formatNumericRooms, buildTelegramPropertyHref } from "../utils/listingText"
import { trackClickTelegram } from "../analytics"

const Property = ({ data }) => {









    const {
        i18n,
        t
    } = useTranslation();

    const { currency, rate } = useCurrency();



    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);









    if (!data) return null;

    const images = data.images || [];
    const roomsDisplay = formatNumericRooms(roomsLabel(data.bedrooms, i18n.language), i18n.language);
    const tgHref = buildTelegramPropertyHref({
        prefix: t("telegramPropertyPrefill"),
        title: data.title?.[i18n.language] || data.title?.ru || "",
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
    });

    return (

        <section className={s.property}>


            <div className={s.all}>


                <motion.div

                    className={s.swiperWrapper}

                    initial={{
                        opacity: 0
                    }}

                    animate={{
                        opacity: 1
                    }}

                    transition={{
                        duration: 1
                    }}

                >



                    <Swiper
                        modules={[Navigation, Pagination, Autoplay]}
                        navigation
                        pagination={{ clickable: true }}
                        loop={images.length > 1}
                        autoplay={{ delay: 3000, disableOnInteraction: false }}
                        observer
                        observeParents
                        onSwiper={(swiper) => requestAnimationFrame(() => swiper.update())}
                        onResize={(swiper) => swiper.update()}
                        className={s.mySwiper}
                    >
                        {images.map((img, i) => (
                            <SwiperSlide key={i} className={s.slide}>
                                <img
                                    src={img}
                                    alt={`${data?.title?.[i18n.language] || data?.title?.ru || t("properties")} — ${t("photo")} ${i + 1}`}
                                    loading="lazy"
                                    decoding="async"
                                    onClick={() => {
                                        setIndex(i);
                                        setOpen(true);
                                    }}
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>

                </motion.div>


                {data.video && (
                    <video
                        className={s.videoPlayer}
                        src={data.video}
                        controls
                        preload="metadata"
                    />
                )}







                <div className={s.texts}>





                    <h2>

                        {t("features")}

                    </h2>




                    <div className={s.rooms}>


                        {hasValue(roomsDisplay) && (
                            <span className={s.badgeChip}>
                                {roomsDisplay}
                            </span>
                        )}


                        {hasValue(data.type?.[i18n.language]) && (
                            <span className={s.badgeChip}>
                                {data.type?.[i18n.language]}
                            </span>
                        )}


                    </div>







                    <div className={s.specifi}>


                        <h2>

                            {t("specifications")}

                        </h2>





                        <div className={s.cards}>


                            {hasValue(roomsDisplay) && (
<div className={s.card}>


                                <h4>
                                    {t("bedrooms")}
                                </h4>


                                <h3>

                                    {roomsDisplay}

                                </h3>


                            </div>
)}







                            {hasValue(data.type?.[i18n.language]) && (
<div className={s.card}>


                                <h4>

                                    {t("type")}

                                </h4>


                                <h3>

                                    {data.type?.[i18n.language]}

                                </h3>


                            </div>
)}
                          


                            {hasValue(data.square) && (
<div className={s.card}>
                                <h4>{t("square")}</h4>
                                <h3>
                                    {data.square || "—"} m²
                                </h3>
                            </div>
)}







                            {hasValue(data.price) && (
<div className={s.card}>


                                <h4>

                                    {t("price")}

                                </h4>


                                <h3>

                                    {formatPriceIn(data.price, currency, rate)}

                                </h3>


                            </div>
)}




                        </div>



                    </div>

                    <div className={s.ctaRow}>
                        <a
                            href={tgHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={s.telegramCta}
                            onClick={() => trackClickTelegram()}
                        >
                            <Send size={16} />
                            <span>{t("telegramPropertyCta")}</span>
                        </a>
                    </div>

                </div>





            </div>









            <div className={s.text}>




                <h2>

                    {t("about")}

                </h2>



                <p>

                    {cleanListingDescription(data.about?.[i18n.language] || data.about?.ru)}

                </p>




            </div>









            {
                open &&


                <GalleryModal


                    images={images}


                    activeIndex={index}


                    onClose={() => setOpen(false)}


                />

            }





        </section>

    )

}



export default Property