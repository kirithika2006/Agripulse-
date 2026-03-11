import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function WeeklyGuidance({ data }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(0);
    if (!data) return null;

    const { currentStage, currentWeek, weeks } = data;

    return (
        <div className="weekly-card">
            <h3 className="card-title">📅 {t('yc_weekly_title')}</h3>

            <div className="current-stage-badge">
                <span className="stage-icon">🌱</span>
                <div>
                    <div className="stage-label">{t('yc_current_stage')}</div>
                    <div className="stage-name">{t(`yc_stage_${currentStage}`)}</div>
                    <div className="stage-week">{t('yc_week')} {currentWeek}</div>
                </div>
            </div>

            <div className="weekly-accordion">
                {weeks.map((week, i) => (
                    <div key={i} className={`week-item ${open === i ? 'open' : ''}`}>
                        <button className="week-header" onClick={() => setOpen(open === i ? -1 : i)}>
                            <div className="week-header-left">
                                <span className="week-num">{t('yc_week')} {week.weekNumber}</span>
                                <span className="week-stage">{t(`yc_stage_${week.stage}`)}</span>
                            </div>
                            <div className="week-header-right">
                                <span className="week-range">{week.dayRange}</span>
                                <span className="week-arrow">{open === i ? '▲' : '▼'}</span>
                            </div>
                        </button>

                        {open === i && (
                            <div className="week-body">
                                <div className="week-weather-note">{t(week.weatherNote)}</div>
                                <div className="activities-title">{t('yc_activities')}</div>
                                <ul className="activities-list">
                                    {week.activities.map((act, j) => (
                                        <li key={j} className="activity-item">
                                            <span className="act-dot">●</span>
                                            {t(act)}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
