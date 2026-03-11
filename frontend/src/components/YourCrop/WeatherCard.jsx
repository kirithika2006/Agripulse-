import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function WeatherCard({ weather }) {
    const { t } = useLanguage();
    if (!weather) return null;

    const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;

    return (
        <div className="weather-card">
            <h3 className="card-title">🌤 {t('yc_weather_title')}</h3>
            <div className="weather-main">
                <div className="weather-icon-wrap">
                    <img src={iconUrl} alt={weather.description} className="weather-icon" />
                </div>
                <div className="weather-temp">
                    <span className="temp-value">{Math.round(weather.temperature)}{t('yc_temp_unit')}</span>
                    <span className="weather-city">{weather.city}</span>
                    <span className="weather-desc">{weather.description}</span>
                </div>
            </div>
            <div className="weather-details">
                <div className="weather-detail">
                    <span className="detail-icon">💧</span>
                    <span className="detail-label">{t('yc_humidity')}</span>
                    <span className="detail-value">{weather.humidity}%</span>
                </div>
                <div className="weather-detail">
                    <span className="detail-icon">💨</span>
                    <span className="detail-label">{t('yc_wind')}</span>
                    <span className="detail-value">{weather.windSpeed} {t('yc_wind_unit')}</span>
                </div>
                <div className="weather-detail">
                    <span className="detail-icon">🌡</span>
                    <span className="detail-label">{t('yc_feels_like')}</span>
                    <span className="detail-value">{Math.round(weather.feelsLike)}{t('yc_temp_unit')}</span>
                </div>
            </div>
        </div>
    );
}
