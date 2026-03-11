import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

const alertColors = { danger: '#E53935', warning: '#F57C00', info: '#1976D2' };
const alertBg = { danger: '#FFEBEE', warning: '#FFF3E0', info: '#E3F2FD' };

export default function Suggestions({ suggestions }) {
    const { t } = useLanguage();
    if (!suggestions) return null;

    const { alerts, tips, precautions } = suggestions;

    return (
        <div className="suggestions">
            <h3 className="card-title">🌿 {t('yc_suggestions_title')}</h3>

            {alerts.length > 0 && (
                <div className="suggestion-section">
                    <h4 className="sub-title">⚠️ {t('yc_alerts_title')}</h4>
                    {alerts.map((a, i) => (
                        <div key={i} className="alert-item"
                            style={{ background: alertBg[a.type], borderLeft: `4px solid ${alertColors[a.type]}` }}>
                            {t(a.key)}
                        </div>
                    ))}
                </div>
            )}

            {tips.length > 0 && (
                <div className="suggestion-section">
                    <h4 className="sub-title">💡 {t('yc_tips_title')}</h4>
                    {tips.map((tp, i) => (
                        <div key={i} className="tip-item">✅ {t(tp.key)}</div>
                    ))}
                </div>
            )}

            {precautions.length > 0 && (
                <div className="suggestion-section">
                    <h4 className="sub-title">🛡 {t('yc_precautions_title')}</h4>
                    {precautions.map((p, i) => (
                        <div key={i} className="precaution-item">• {t(p.key)}</div>
                    ))}
                </div>
            )}
        </div>
    );
}
