import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

const sections = [
    {
        key: 'crop_details',
        fields: [
            { key: 'daysSinceSeed', type: 'number', placeholder: 'yc_enter_days_placeholder' }
        ]
    },
    {
        key: 'soil',
        fields: [
            { key: 'soilTested', type: 'radio', options: ['yes', 'no'] },
            { key: 'nutrientDeficiency', type: 'radio', options: ['yes', 'no'] }
        ]
    },
    {
        key: 'water',
        fields: [
            { key: 'waterConsistent', type: 'radio', options: ['yes', 'no'] },
            { key: 'waterSource', type: 'radio', options: ['borewell', 'canal', 'rain', 'river', 'pond'] }
        ]
    },
    {
        key: 'fertilizer',
        fields: [
            { key: 'farmingType', type: 'radio', options: ['organic', 'chemical', 'both'] },
            { key: 'cropRotation', type: 'radio', options: ['yes', 'no'] }
        ]
    },
    {
        key: 'location',
        fields: [
            { key: 'farmSize', type: 'number', placeholder: 'yc_enter_acres_placeholder' },
            { key: 'nearbyFarm', type: 'radio', options: ['yes', 'no'] },
            { key: 'location', type: 'text', placeholder: 'yc_enter_city_placeholder' }
        ]
    }
];

const questionMap = {
    daysSinceSeed: 'yc_q_days_since_seed',
    soilTested: 'yc_q_soil_tested',
    nutrientDeficiency: 'yc_q_nutrient_deficiency',
    waterConsistent: 'yc_q_water_consistent',
    waterSource: 'yc_q_water_source',
    farmingType: 'yc_q_farming_type',
    cropRotation: 'yc_q_crop_rotation',
    farmSize: 'yc_q_farm_size',
    nearbyFarm: 'yc_q_nearby_farm',
    location: 'yc_q_location'
};

const optionMap = {
    yes: 'yc_yes',
    no: 'yc_no',
    organic: 'yc_organic',
    chemical: 'yc_chemical',
    both: 'yc_both',
    borewell: 'yc_borewell',
    canal: 'yc_canal',
    rain: 'yc_rain',
    river: 'yc_river',
    pond: 'yc_pond'
};

export default function FarmForm({ onSubmit, onBack }) {
    const { t } = useLanguage();
    const [step, setStep] = useState(0);
    const [data, setData] = useState({});

    const section = sections[step];

    const updateField = (key, value) => setData(d => ({ ...d, [key]: value }));

    const isStepValid = () => section.fields.every(f => data[f.key]);

    const handleNext = () => {
        if (step < sections.length - 1) setStep(s => s + 1);
        else onSubmit(data);
    };

    return (
        <div className="farm-form">
            {/* Progress */}
            <div className="progress-bar">
                {sections.map((s, i) => (
                    <div key={s.key} className={`progress-step ${i <= step ? 'active' : ''} ${i === step ? 'current' : ''}`}>
                        <div className="progress-dot">{i + 1}</div>
                        <span className="progress-label">{t(`yc_section_${s.key}`)}</span>
                    </div>
                ))}
            </div>

            {/* Section */}
            <div className="form-section">
                <h2 className="section-title">{t(`yc_section_${section.key}`)}</h2>

                {section.fields.map(field => (
                    <div key={field.key} className="form-field">
                        <label className="field-label">{t(questionMap[field.key])}</label>

                        {field.type === 'radio' && (
                            <div className="radio-group">
                                {field.options.map(opt => (
                                    <button key={opt}
                                        className={`radio-btn ${data[field.key] === opt ? 'selected' : ''}`}
                                        onClick={() => updateField(field.key, opt)}>
                                        {t(optionMap[opt])}
                                    </button>
                                ))}
                            </div>
                        )}

                        {(field.type === 'number' || field.type === 'text') && (
                            <input
                                className="text-input"
                                type={field.type}
                                placeholder={t(field.placeholder)}
                                value={data[field.key] || ''}
                                onChange={e => updateField(field.key, e.target.value)}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Navigation */}
            <div className="form-nav">
                <button className="btn btn-secondary" onClick={step === 0 ? onBack : () => setStep(s => s - 1)}>
                    ← {t('yc_back')}
                </button>
                <button className="btn btn-primary" onClick={handleNext} disabled={!isStepValid()}>
                    {step === sections.length - 1 ? t('yc_submit') : t('yc_next') + ' →'}
                </button>
            </div>
        </div>
    );
}
