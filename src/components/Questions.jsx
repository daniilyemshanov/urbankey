import { useState } from "react";
import s from "./Questions.module.css";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

const Questions = () => {
    const { t } = useTranslation();
    const [openIds, setOpenIds] = useState({ 1: true });

    const properties = [1, 2, 3, 4, 5, 6, 7].map((id) => ({
        id,
        title: t(`f.items.q${id}.title`),
        description: t(`f.items.q${id}.desc`),
    }));

    const toggleItem = (id) => {
        setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <section className={s.questions} id="questions">
            <motion.div
                className={s.text}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
            >
                <img src="/Abstract Design.svg" alt="" className={s.logo} />
                <h2>{t("f.title")}</h2>
                <div className={s.titles}>
                    <p>{t("f.subtitle")}</p>
                </div>
            </motion.div>

            <div className={s.accordionGrid}>
                {properties.map((item) => {
                    const isOpen = Boolean(openIds[item.id]);
                    return (
                        <div
                            key={item.id}
                            className={`${s.accordionItem} ${isOpen ? s.accordionOpen : ""}`}
                        >
                            <button
                                type="button"
                                className={s.accordionTrigger}
                                aria-expanded={isOpen}
                                onClick={() => toggleItem(item.id)}
                            >
                                <span className={s.accordionQuestion}>{item.title}</span>
                                <ChevronDown size={20} className={s.accordionIcon} />
                            </button>
                            <div className={s.accordionBody} hidden={!isOpen}>
                                <p>{item.description}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default Questions;
