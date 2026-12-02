import s from './Connect.module.css'
import { useForm } from "react-hook-form"
import { useState, useContext } from "react"
import { toast } from "react-toastify"
import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { sendLead } from "../utils/sendLead"
import { trackFormStart } from "../analytics"
import TurnstileWidget from "./TurnstileWidget"
import { MyContext } from "../Context"
import ConsentNote from "./ConsentNote";

const Connect = ({ variant = "commercial", propertyId = null, propertyTitle = "" }) => {

    const { t } = useTranslation()
    const { profile } = useContext(MyContext)
    const isResidential = variant === "residential";

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    const [captchaToken, setCaptchaToken] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const sendTelegram = async (data) => {

        setSubmitting(true);

        try {

            await sendLead({
                source: "Connect_one",
                data: {
                    ...data,
                    inquiry_key: data.inquiry,
                    property_category: isResidential ? "apartment" : "commercial",
                    ...(propertyId != null ? { property_id: propertyId } : {}),
                    ...(propertyTitle ? { property_title: propertyTitle } : {}),
                },
                captchaToken,
                honeypot: data.company,
                skipCrm: profile?.role === "admin"
            });

            toast.success(t("messageSent"));
            reset();
            setCaptchaToken(null);

        } catch (error) {

            console.error(error);
            toast.error(t("messageError"));

        } finally {
            setSubmitting(false);
        }
    };

    const onSubmit = (data) => {
        sendTelegram(data);
    };

    const fadeUp = {
        hidden: {
            opacity: 1,
            y: 0
        },

        visible: (custom) => ({
            opacity: 1,
            y: 0,

            transition: {
                duration: 0.4,
                delay: custom * 0.04,
                ease: [0.22, 1, 0.36, 1]
            }
        })
    };

    return (

        <section className={s.connect}>

            <motion.div
                className={s.text}

                initial={{
                    opacity: 1,
                    y: 0
                }}

                whileInView={{
                    opacity: 1,
                    y: 0
                }}

                viewport={{
                    once: true,
                    amount: 0.1
                }}
            >

                <img
                    src="/Abstract Design.svg"
                    alt=""
                    className={s.logo}
                />

                <h2>
                    {t("connect2Title")}
                </h2>

                <p>
                    {t("connectDescription")}
                </p>

            </motion.div>

            <motion.form
                className={s.requestForm}
                onSubmit={handleSubmit(onSubmit)}
                onFocus={() => trackFormStart(isResidential ? "PropertyConnect" : "Connect_one")}

                initial="hidden"
                whileInView="visible"

                viewport={{
                    once: true,
                    amount: 0.2
                }}
            >

                <div className={s.block}>

                    <motion.div
                        className={s.first}
                        variants={fadeUp}
                        custom={1}
                    >

                        <p className={s.fieldLabel}>{t("firstName")}</p>

                        <input
                            className={s.inp}
                            placeholder={t("firstName")}

                            {...register("firstname", {
                                required: {
                                    value: true,
                                    message: t("firstNameRequired")
                                }
                            })}
                        />

                        {errors.firstname && (
                            <span className={s.error}>
                                {errors.firstname.message}
                            </span>
                        )}

                    </motion.div>

                    <motion.div
                        className={s.second}
                        variants={fadeUp}
                        custom={2}
                    >

                        <p className={s.fieldLabel}>{t("lastName")}</p>

                        <input
                            className={s.inp}
                            placeholder={t("lastName")}

                            {...register("secondname", {
                                required: {
                                    value: true,
                                    message: t("lastNameRequired")
                                }
                            })}
                        />

                        {errors.secondname && (
                            <span className={s.error}>
                                {errors.secondname.message}
                            </span>
                        )}

                    </motion.div>

                    <motion.div
                        className={s.email}
                        variants={fadeUp}
                        custom={3}
                    >

                        <p className={s.fieldLabel}>{t("email")}</p>

                        <input
                            className={s.inp}
                            type="email"
                            placeholder={t("email")}

                            {...register("email", {
                                required: {
                                    value: true,
                                    message: t("emailRequired")
                                }
                            })}
                        />

                        {errors.email && (
                            <span className={s.error}>
                                {errors.email.message}
                            </span>
                        )}

                    </motion.div>

                    <motion.div
                        className={s.phone}
                        variants={fadeUp}
                        custom={4}
                    >

                        <p className={s.fieldLabel}>{t("phone")}</p>

                        <input
                            className={s.inp}
                            placeholder={t("phone")}

                            {...register("phone", {
                                required: {
                                    value: true,
                                    message: t("phoneRequired")
                                }
                            })}
                        />

                        {errors.phone && (
                            <span className={s.error}>
                                {errors.phone.message}
                            </span>
                        )}

                    </motion.div>

                    <motion.div
                        className={s.type}
                        variants={fadeUp}
                        custom={5}
                    >

                        <p className={s.fieldLabel}>{t("inquiryType")}</p>

                        <select
                            className={s.select}

                            {...register("inquiry", {
                                required: {
                                    value: true,
                                    message: t("inquiryRequired")
                                }
                            })}
                        >

                            <option value="">
                                {t("selectInquiry")}
                            </option>

                            {isResidential ? (
                                <>
                                    <option value="buy">
                                        {t("buyingProperty")}
                                    </option>
                                    <option value="rent">
                                        {t("leadPopupTypeRent")}
                                    </option>
                                    <option value="sell">
                                        {t("sellingProperty")}
                                    </option>
                                    <option value="invest">
                                        {t("investmentOpportunities")}
                                    </option>
                                    <option value="consult">
                                        {t("realEstateConsultation")}
                                    </option>
                                </>
                            ) : (
                                <>
                                    <option value="commercial_buy">
                                        {t("buyCommercial")}
                                    </option>
                                    <option value="commercial_rent">
                                        {t("rentCommercial")}
                                    </option>
                                    <option value="commercial_sell">
                                        {t("sellCommercial")}
                                    </option>
                                    <option value="invest">
                                        {t("investmentOpportunities")}
                                    </option>
                                    <option value="other">
                                        {t("other")}
                                    </option>
                                </>
                            )}

                        </select>

                    </motion.div>

                    <motion.div
                        className={s.how}
                        variants={fadeUp}
                        custom={6}
                    >

                        <p className={s.fieldLabel}>{t("hearAboutUs")}</p>

                        <select
                            className={s.select}

                            {...register("hear", {
                                required: {
                                    value: true,
                                    message: t("fieldRequired")
                                }
                            })}
                        >

                            <option value="">
                                {t("select")}
                            </option>

                            <option>Google</option>
                            <option>Instagram</option>
                            <option>TikTok</option>
                            <option>Facebook</option>
                            <option>{t("friends")}</option>
                            <option>YouTube</option>
                            <option>{t("other")}</option>

                        </select>

                    </motion.div>

                </div>

                <motion.div
                    className={s.message}
                    variants={fadeUp}
                    custom={7}
                >

                    <p className={s.fieldLabel}>{t("message")}</p>

                    <textarea
                        className={s.inp}
                        placeholder={t("yourMessage")}

                        {...register("description", {
                            required: {
                                value: true,
                                message: t("messageRequired")
                            }
                        })}
                    />

                </motion.div>

                <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    className={s.honeypot}
                    aria-hidden="true"
                    {...register("company")}
                />

                <ConsentNote />

                <TurnstileWidget
                    className={s.captcha}
                    onVerify={setCaptchaToken}
                    onExpire={() => setCaptchaToken(null)}
                />

                <motion.button
                    className={s.btn}
                    type="submit"
                    disabled={submitting}

                    whileHover={{
                        scale: 1.03,
                        y: -2
                    }}

                    whileTap={{
                        scale: 0.97
                    }}
                >
                    {submitting ? t("sending") : t("sendMessage")}
                </motion.button>

            </motion.form>

        </section>
    )
}

export default Connect