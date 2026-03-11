import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import WeatherCard from '../../components/YourCrop/WeatherCard';
import Suggestions from '../../components/YourCrop/Suggestions';
import IrrigationSchedule from '../../components/YourCrop/IrrigationSchedule';
import WeeklyGuidance from '../../components/YourCrop/WeeklyGuidance';
import crops from '../../data/crops';
import './YourCrop.css';

export default function YourCropResults() {
    const { t } = useLanguage();
    const location = useLocation();
    const navigate = useNavigate();
    const { crop, weather, results } = location.state || {};

    if (!results) {
        return (
            <div className="your-crop-page">
                <div className="error-screen">
                    <p>No results found. Please start over.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/your-crop')}>Restart</button>
                </div>
            </div>
        );
    }

    const selectedCrop = crops.find(c => c.id === crop);

    return (
        <div className="your-crop-page">
            <div className="results-container">
                <header className="results-header">
                    <div className="results-crop-badge">
                        <span className="crop-emoji">{selectedCrop?.emoji}</span>
                        <span className="crop-name">{t(`yc_crop_${crop}`)}</span>
                    </div>
                    <h2 className="results-title">{t('yc_results_title')}</h2>
                </header>

                <div className="results-grid">
                    <WeatherCard weather={weather} />
                    <Suggestions suggestions={results.suggestions} />
                    <IrrigationSchedule data={results.irrigationSchedule} />
                    <WeeklyGuidance data={results.weeklyGuidance} />
                </div>

                <button className="btn btn-restart" onClick={() => navigate('/your-crop')}>
                    ↺ {t('yc_restart')}
                </button>
            </div>
        </div>
    );
}
