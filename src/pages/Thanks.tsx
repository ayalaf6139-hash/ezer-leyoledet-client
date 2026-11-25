import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import Loading from '../components/Loading';
import { usePublicThanks, useSendThankYou } from '../hooks/useThanks';
import { getErrorMessage } from '../utils/api';
import type { ThankYouFormData } from '../types';
import logo from '../assets/ezer-logo.png';
import { btnGold, card, eyebrow, form, goldLine, link, muted, pageTitle, sectionTitle } from '../utils/styles';

export default function Thanks() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ThankYouFormData>();

    const sendThankYou = useSendThankYou();
    const { data: thanks, isLoading } = usePublicThanks();

    const onSubmit = (data: ThankYouFormData) => {
        sendThankYou.mutate(data, { onSuccess: () => reset() });
    };

    return (
        <div className="min-h-screen">
            <header className="bg-white/90 shadow-[0_8px_30px_-20px_rgba(90,63,18,0.5)]">
                <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-2">
                    <img src={logo} alt="עזר ליולדת – מבשלות באהבה · בית השם" className="h-20 w-auto" />
                    <Link to="/login" className={link}>כניסה למתנדבות</Link>
                </div>
                <div className={goldLine} />
            </header>

            <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
                <div className="text-center">
                    <p className={eyebrow}>מכל הלב</p>
                    <h1 className={`${pageTitle} mt-1`}>משפחות מוסרות תודה</h1>
                    <p className={`${muted} mt-3`}>קיבלתם ארוחות מעזר ליולדת? נשמח לשמוע כמה מילים חמות, והן יגיעו לכל המתנדבות</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className={form}>
                    <h2>כתיבת תודה</h2>

                    <div>
                        <label htmlFor="familyName">שם המשפחה:</label>
                        <input
                            id="familyName"
                            type="text"
                            placeholder="משפחת..."
                            {...register('familyName', {
                                required: 'שדה חובה',
                                minLength: { value: 2, message: 'לפחות 2 תווים' },
                                maxLength: { value: 100, message: 'עד 100 תווים' },
                            })}
                        />
                        {errors.familyName && <span>{errors.familyName.message}</span>}
                    </div>

                    <div>
                        <label htmlFor="message">מילים חמות:</label>
                        <textarea
                            id="message"
                            rows={5}
                            {...register('message', {
                                required: 'שדה חובה',
                                minLength: { value: 5, message: 'לפחות 5 תווים' },
                                maxLength: { value: 1000, message: 'עד 1000 תווים' },
                            })}
                        />
                        {errors.message && <span>{errors.message.message}</span>}
                        <small>התודה תוצג באתר לאחר אישור הרכזת</small>
                    </div>

                    {sendThankYou.isSuccess && (
                        <p role="status" className="mb-4 rounded-2xl border border-gold-200 bg-gold-50 px-5 py-4 text-sm font-semibold text-gold-800">
                            {sendThankYou.data}
                        </p>
                    )}
                    {sendThankYou.isError && (
                        <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-800">
                            {getErrorMessage(sendThankYou.error, 'השליחה נכשלה, נסו שוב')}
                        </p>
                    )}

                    <button type="submit" disabled={sendThankYou.isPending} className={`${btnGold} w-full`}>
                        {sendThankYou.isPending ? 'שולח...' : 'שליחת התודה'}
                    </button>
                </form>

                <section>
                    <h2 className={sectionTitle}>מה כתבו המשפחות</h2>
                    {isLoading && <Loading />}
                    {thanks && thanks.length === 0 && <p className={`${card} ${muted} text-center`}>עדיין אין תודות להצגה</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        {thanks?.map((thankYou) => (
                            <article key={thankYou.id} className={card}>
                                <p className="whitespace-pre-line leading-relaxed text-ink">{thankYou.message}</p>
                                <p className="mt-4 font-serif font-bold text-gold-700">{thankYou.familyName}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="py-8 text-center text-xs tracking-[0.2em] text-ink-soft">
                <div className={`mx-auto mb-4 max-w-xs ${goldLine}`} />
                עזר ליולדת · מבשלות באהבה · קהילת בית השם
            </footer>
        </div>
    );
}
