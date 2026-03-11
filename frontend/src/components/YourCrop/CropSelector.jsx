import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import crops from '../../data/crops';

export default function CropSelector({ onSelect, onBack }) {
    const { t } = useLanguage();

    return (
        <div className="crop-selector">
            <div className="crop-selector-header">
                {onBack && (
                    <button className="back-to-home" onClick={onBack}>← {t('back')}</button>
                )}
                <div>
                    <h2 className="section-title">🌾 {t('yc_selectCrop')}</h2>
                    <p className="section-subtitle">{t('yc_selectCropSubtitle')}</p>
                </div>
            </div>
            <div className="crop-grid">
                {crops.map(crop => (
                    <button key={crop.id} className="crop-card" onClick={() => onSelect(crop.id)}
                        style={{ '--crop-color': crop.color }}>
                        <span className="crop-emoji">{crop.emoji}</span>
                        <span className="crop-name">{t(`yc_crop_${crop.id}`)}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
