import { useState } from 'react';
import { useBulkCreateVolunteers } from '../hooks/useVolunteers';
import { getErrorMessage } from '../utils/api';
import type { BulkVolunteerRow } from '../types';
import { btnGold, btnOutline, card, formFields, muted, sectionTitle } from '../utils/styles';

function parseRows(text: string): BulkVolunteerRow[] {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
            const [firstName = '', lastName = '', phone = '', email = ''] = line.split(/\t|,/).map((part) => part.trim());
            return { firstName, lastName, phone, email };
        });
}

export default function BulkVolunteersForm() {
    const [isOpen, setIsOpen] = useState(false);
    const [text, setText] = useState('');
    const bulkCreate = useBulkCreateVolunteers();
    const rows = parseRows(text);

    const submit = () => {
        bulkCreate.mutate(rows, {
            onSuccess: (result) => {
                if (result.failedCount === 0) setText('');
            },
        });
    };

    if (!isOpen) {
        return (
            <button type="button" className={btnOutline} onClick={() => setIsOpen(true)}>
                הוספת כמה מתנדבות בבת אחת
            </button>
        );
    }

    return (
        <section className={`${card} ${formFields}`}>
            <h2 className={sectionTitle}>הוספת כמה מתנדבות בבת אחת</h2>
            <div>
                <label htmlFor="bulk">מתנדבת אחת בכל שורה: שם פרטי, שם משפחה, טלפון, אימייל</label>
                <textarea
                    id="bulk"
                    rows={8}
                    dir="rtl"
                    placeholder={'חנה, מזרחי, 050-3334455, hana@example.com\nרחל, לוי, 052-1112233, rachel@example.com'}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <small>אפשר גם להעתיק עמודות מטבלת אקסל. כל מתנדבת תקבל מייל לבחירת סיסמה. עד 100 בכל פעם.</small>
            </div>

            {bulkCreate.isSuccess && (
                <div role="status" className="mb-4 rounded-2xl border border-gold-200 bg-gold-50 px-5 py-4 text-sm text-gold-900">
                    <p className="font-bold">נוספו {bulkCreate.data.createdCount} מתנדבות.</p>
                    {bulkCreate.data.failedCount > 0 && (
                        <>
                            <p className="mt-2 font-bold text-rose-800">{bulkCreate.data.failedCount} שורות לא נוספו:</p>
                            <ul className="mt-1 list-inside list-disc text-rose-800">
                                {bulkCreate.data.failed.map((failure) => (
                                    <li key={failure.row}>
                                        שורה {failure.row}{failure.email ? ` (${failure.email})` : ''}: {failure.reason}
                                    </li>
                                ))}
                            </ul>
                            <p className={`${muted} mt-2`}>השורות שנוספו כבר נשמרו. תקני את השאר ושלחי רק אותן.</p>
                        </>
                    )}
                </div>
            )}
            {bulkCreate.isError && (
                <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-800">
                    {getErrorMessage(bulkCreate.error, 'ההוספה נכשלה, נסי שוב')}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={btnGold} disabled={rows.length === 0 || bulkCreate.isPending} onClick={submit}>
                    {bulkCreate.isPending ? 'מוסיף...' : `הוספת ${rows.length} מתנדבות`}
                </button>
                <button type="button" className={btnOutline} onClick={() => setIsOpen(false)}>
                    סגירה
                </button>
            </div>
        </section>
    );
}
