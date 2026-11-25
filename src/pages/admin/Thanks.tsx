import { useState } from 'react';
import { Link } from 'react-router-dom';
import Loading from '../../components/Loading';
import ErrorMessage from '../../components/ErrorMessage';
import { useAdminThanks, useDeleteThankYou, useUpdateThankYou } from '../../hooks/useThanks';
import { getErrorMessage } from '../../utils/api';
import { formatDateTime } from '../../utils/format';
import type { ThankYouStatus } from '../../types';
import { btnSmall, btnSmallDanger, card, chip, eyebrow, filterBar, link, muted, page, pageHeader, pageTitle, table, tableWrap } from '../../utils/styles';

const statusLabels: Record<ThankYouStatus, string> = {
    PENDING: 'ממתינה',
    APPROVED: 'מוצגת באתר',
    HIDDEN: 'מוסתרת',
};

const chipStatus: Record<ThankYouStatus, string> = {
    PENDING: 'PENDING',
    APPROVED: 'ACTIVE',
    HIDDEN: '',
};

export default function AdminThanks() {
    const [status, setStatus] = useState<ThankYouStatus | ''>('PENDING');

    const { data, isLoading, error } = useAdminThanks(status);
    const updateThankYou = useUpdateThankYou();
    const deleteThankYou = useDeleteThankYou();
    const isBusy = updateThankYou.isPending || deleteThankYou.isPending;

    const changeStatus = (id: number, newStatus: ThankYouStatus) => {
        updateThankYou.mutate(
            { id, status: newStatus },
            { onError: (err) => alert(getErrorMessage(err, 'העדכון נכשל, נסי שוב')) },
        );
    };

    const remove = (id: number) => {
        if (!window.confirm('למחוק את התודה לצמיתות?')) return;
        deleteThankYou.mutate(id, { onError: (err) => alert(getErrorMessage(err, 'המחיקה נכשלה, נסי שוב')) });
    };

    return (
        <div className={page}>
            <div className={pageHeader}>
                <p className={eyebrow}>מילים חמות</p>
                <h1 className={`${pageTitle} mt-1`}>משפחות מוסרות תודה</h1>
                <p className={`${muted} mt-2`}>
                    תודה מוצגת לכולם רק אחרי אישור. קישור לטופס למשפחות:{' '}
                    <Link to="/thanks" className={link}>{`${window.location.origin}/thanks`}</Link>
                </p>
            </div>

            <div className={filterBar}>
                <label htmlFor="status">סטטוס:</label>
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as ThankYouStatus | '')}>
                    <option value="PENDING">ממתינות לאישור</option>
                    <option value="APPROVED">מוצגות באתר</option>
                    <option value="HIDDEN">מוסתרות</option>
                    <option value="">הכול</option>
                </select>
            </div>

            {isLoading && <Loading />}
            {error && <ErrorMessage error={error} />}

            {data && data.items.length === 0 && <p className={`${card} ${muted} text-center`}>אין תודות להצגה</p>}

            {data && data.items.length > 0 && (
                <div className={tableWrap}>
                    <table className={table}>
                        <thead>
                            <tr>
                                <th>משפחה</th>
                                <th>הודעה</th>
                                <th>התקבלה</th>
                                <th>סטטוס</th>
                                <th>פעולות</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((thankYou) => (
                                <tr key={thankYou.id}>
                                    <td className="font-bold">{thankYou.familyName}</td>
                                    <td className="min-w-64 whitespace-pre-line">{thankYou.message}</td>
                                    <td className="whitespace-nowrap">{formatDateTime(thankYou.createdAt)}</td>
                                    <td><span className={chip} data-status={chipStatus[thankYou.status]}>{statusLabels[thankYou.status]}</span></td>
                                    <td className="whitespace-nowrap">
                                        {thankYou.status !== 'APPROVED' && (
                                            <button className={btnSmall} type="button" disabled={isBusy} onClick={() => changeStatus(thankYou.id, 'APPROVED')}>
                                                אישור והצגה
                                            </button>
                                        )}
                                        {thankYou.status !== 'HIDDEN' && (
                                            <button className={btnSmall} type="button" disabled={isBusy} onClick={() => changeStatus(thankYou.id, 'HIDDEN')}>
                                                הסתרה
                                            </button>
                                        )}
                                        <button className={btnSmallDanger} type="button" disabled={isBusy} onClick={() => remove(thankYou.id)}>
                                            מחיקה
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
