import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function IrrigationSchedule({ data }) {
    const { t } = useLanguage();
    if (!data) return null;

    const { schedule, interval } = data;
    const amountKey = `yc_amount_${schedule[0]?.amount || 'medium'}`;

    return (
        <div className="irrigation-card">
            <h3 className="card-title">💧 {t('yc_irrigation_title')}</h3>

            <div className="irrigation-summary">
                <div className="irr-badge">
                    <span className="irr-interval">{t('yc_interval_label')} {interval} {t('yc_days')}</span>
                </div>
                <div className="irr-amount">{t(amountKey)}</div>
                <div className="irr-time">⏰ {t('yc_best_time')}</div>
            </div>

            <div className="irr-weeks">
                {schedule.map(week => (
                    <div key={week.week} className="irr-week">
                        <div className="irr-week-header">{t('yc_week')} {week.week}</div>
                        <div className="irr-days">
                            {[1, 2, 3, 4, 5, 6, 7].map(day => (
                                <div key={day} className={`irr-day ${week.days.includes(day) ? 'water-day' : ''}`}>
                                    {day}
                                    {week.days.includes(day) && <span className="drop">💧</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
