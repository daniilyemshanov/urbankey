import s from "./CommercialProperty.module.css";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useCurrency } from "../context/CurrencyContext";
import { formatPriceIn } from "../utils/currency";

import {
    Swiper,
    SwiperSlide
} from "swiper/react";

import {
    Navigation,
    Pagination,
    Autoplay
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { useState } from "react";
import { Send } from "lucide-react";

import GalleryModal from "./GalleryModal";
import { hasValue } from "../utils/hasValue";
import { cleanListingDescription, buildTelegramPropertyHref } from "../utils/listingText";
import { trackClickTelegram } from "../analytics";


const CommercialProperty = ({ data }) => {


    const {
        i18n,
        t
    } = useTranslation();

    const { currency, rate } = useCurrency();



    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);



    if (!data) return null;



    const lang = i18n.language;


    const text = (field) => {

        return (
            data[field]?.[lang] ||
            data[field]?.ru ||
            data[field]?.en ||
            data[field]?.uz ||
            "—"
        );

    };

    const tgHref = buildTelegramPropertyHref({
        prefix: t("telegramPropertyPrefill"),
        title: text("title"),
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
    });



    const images = data.images || [];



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

                        modules={[
                            Navigation,
                            Pagination,
                            Autoplay
                        ]}

                        navigation

                        pagination={{
                            clickable: true
                        }}

                        loop={
                            images.length > 1
                        }

                        autoplay={{
                            delay: 3000,
                            disableOnInteraction: false
                        }}

                        observer
                        observeParents
                        onSwiper={(swiper) => {
                            requestAnimationFrame(() => swiper.update());
                        }}

                        className={s.mySwiper}

                    >


                        {
                            images.map((img, i) => (


                                <SwiperSlide
                                    key={i}
                                    className={s.slide}
                                >


                                    <img
                                        src={img}
                                        alt=""
                                        onClick={() => {

                                            setIndex(i);
                                            setOpen(true);

                                        }}
                                    />


                                </SwiperSlide>


                            ))
                        }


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


                        {hasValue(data.floor) && (
<span className={s.badgeChip}>

                            {data.floor || "—"}

                            {" "}

                            {t("floor")}

                        </span>
)}



                        {hasValue(text("class")) && (
<span className={s.badgeChip}>

                            {text("class")}

                        </span>
)}



                    </div>






                    <div className={s.specifi}>


                        <h2>
                            {t("specifications")}
                        </h2>



                        <div className={s.cards}>



                            {hasValue(data.area) && (
<div className={s.card}>

                                <h4>
                                    {t("area")}
                                </h4>

                                <h3>
                                    {data.area || "—"} m²
                                </h3>

                            </div>
)}





                            {hasValue(data.ceiling_height) && (
<div className={s.card}>

                                <h4>
                                    {t("ceiling")}
                                </h4>

                                <h3>
                                    {data.ceiling_height || "—"} m
                                </h3>

                            </div>
)}






                            {hasValue(text("type")) && (
<div className={s.card}>

                                <h4>
                                    {t("type")}
                                </h4>

                                <h3>

                                    {text("type")}

                                </h3>

                            </div>
)}







                            {hasValue(text("purpose")) && (
<div className={s.card}>

                                <h4>
                                    {t("purpose")}
                                </h4>

                                <h3>

                                    {text("purpose")}

                                </h3>


                            </div>
)}







                            {hasValue(data.price) && (
<div className={s.card}>

                                <h4>
                                    {t("price")}
                                </h4>


                                <h3>

                                    {formatPriceIn(data.price, currency, rate) || "—"}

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

                    {cleanListingDescription(text("description"))}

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



export default CommercialProperty;