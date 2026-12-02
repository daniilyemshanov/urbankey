import s from './Elevate.module.css'
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"

const Elevate = () => {

    const { t } = useTranslation()

    return (
        <motion.section
            className={s.elevate}
            id='elevate'
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.1 }}
        >
            <div className={s.container}>

                <h1>
                    {t("elevateTitle")}
                </h1>

                <p>
                    {t("elevateText")}
                </p>

            </div>
        </motion.section>
    )
}

export default Elevate