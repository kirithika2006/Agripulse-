import React from 'react';
import { CheckCircle, AlertTriangle, Droplet, Shield, Leaf } from 'lucide-react';

const DetectionResult = ({ result, onReset, t }) => {
    if (!result) return null;

    // Use translated data if available, fallback to backend data
    const localizedData = t('pdPestData') && t('pdPestData')[result.name]
        ? t('pdPestData')[result.name]
        : null;

    const description = localizedData ? localizedData.desc : result.description;
    const treatments = localizedData ? localizedData.treatments : result.treatments;
    const remedies = localizedData ? localizedData.remedies : result.remedies;
    const prevention = localizedData ? localizedData.prevention : result.prevention;

    return (
        <div className='pd-result-container pd-fade-in'>
            <div className='pd-result-header pd-card'>
                <div className='pd-icon-large-wrapper'>
                    {result.name === 'Healthy Plant'
                        ? <CheckCircle size={64} color='#4CAF50' />
                        : <AlertTriangle size={64} color='#f1c40f' />
                    }
                </div>
                <h1>{(t('pdPests') && t('pdPests')[result.name]) || result.name}</h1>
                <p className='pd-description'>{description}</p>
            </div>

            <div className='pd-solutions-grid'>
                <div className='pd-solution-card pd-card'>
                    <h3><Droplet className='pd-icon-inline' color='#2196F3' /> {t('pdTreatment')}</h3>
                    <ul>
                        {treatments.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                </div>

                <div className='pd-solution-card pd-card'>
                    <h3><Leaf className='pd-icon-inline' color='#4CAF50' /> {t('pdRemedies')}</h3>
                    <ul>
                        {remedies.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                </div>

                <div className='pd-solution-card pd-card'>
                    <h3><Shield className='pd-icon-inline' color='#FF9800' /> {t('pdPrevention')}</h3>
                    <ul>
                        {prevention.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                </div>
            </div>

            <button className='pd-btn-primary pd-reset-btn' onClick={onReset}>
                {t('pdResetBtn')}
            </button>
        </div>
    );
};

export default DetectionResult;
