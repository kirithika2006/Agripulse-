import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'framer-motion';
import {
    CloudSun, Sprout, Bot, Bug, TrendingUp, HandCoins, ShoppingCart,
    Settings, Bell, Menu, X, LogOut, Sun, CloudRain, Wind, Droplets, Cloud, CloudLightning, Snowflake
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [weather, setWeather] = useState(null);
    const [locationAllowed, setLocationAllowed] = useState(false);
    const API_KEY = "a95bc74dd959caff7f8c7f1551945014";

    // Fetch Weather (OpenWeatherMap)
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                setLocationAllowed(true);
                const { latitude, longitude } = position.coords;
                try {
                    const res = await fetch(
                        `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
                    );
                    const data = await res.json();
                    setWeather(data);
                } catch (error) {
                    console.error("Weather fetch failed", error);
                }
            }, (error) => {
                console.log("Location access denied");
                setLocationAllowed(false);
            });
        }
    }, []);

    const menuItems = [
        { id: 'yourCrop', icon: Sprout, label: t('yourCrop'), color: '#4CAF50' },
        { id: 'aiAdvisory', icon: Bot, label: t('aiAdvisory'), color: '#2196F3' },
        { id: 'pestDetection', icon: Bug, label: t('pestDetection'), color: '#f44336' },
        { id: 'marketTracking', icon: TrendingUp, label: t('marketTracking'), color: '#FF9800' },
        { id: 'loanDetails', icon: HandCoins, label: t('loanDetails'), color: '#9C27B0' },
        { id: 'sellCrops', icon: ShoppingCart, label: t('sellCrops'), color: '#795548' },
    ];

    const getDayLabel = (index) => {
        if (index === 0) return t('today');
        if (index === 1) return t('tomorrow');
        if (index === 2) return t('dayAfter');
        return "";
    };

    // Helper to get icon based on OWM condition id
    const getWeatherIcon = (id, size = 24, className = "") => {
        if (id >= 200 && id < 300) return <CloudLightning size={size} color="#5C6BC0" className={className} />;
        if (id >= 300 && id < 600) return <CloudRain size={size} color="#64B5F6" className={className} />;
        if (id >= 600 && id < 700) return <Snowflake size={size} color="#90CAF9" className={className} />;
        if (id >= 700 && id < 800) return <Wind size={size} color="#CFD8DC" className={className} />; // Atmosphere (fog, etc)
        if (id === 800) return <Sun size={size} color="#FFD700" className={className} />;
        if (id > 800) return <CloudSun size={size} color="#FFB74D" className={className} />;
        return <CloudSun size={size} color="#90CAF9" className={className} />;
    };

    // Helper to extract daily forecast (approximate by taking 24h steps)
    const getForecastData = () => {
        if (!weather || !weather.list) return [];
        // list[0] is now. list[8] is +24h, list[16] is +48h
        return [weather.list[0], weather.list[8], weather.list[16]];
    };

    const forecastItems = getForecastData();

    return (
        <div className="dashboard-container">
            {/* Sidebar Overlay */}
            {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

            {/* Sidebar */}
            <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2>Agripulse</h2>
                    <button onClick={() => setSidebarOpen(false)} className="close-btn"><X /></button>
                </div>
                <nav className="sidebar-nav">
                    {menuItems.map(item => (
                        <div key={item.id} className="nav-item">
                            <item.icon size={20} color={item.color} /> <span>{item.label}</span>
                        </div>
                    ))}
                    <div className="nav-divider"></div>
                    <div className="nav-item"><Settings size={20} /> <span>{t('settings')}</span></div>
                    <div className="nav-item logout" onClick={() => navigate('/')}><LogOut size={20} /> <span>{t('logout')}</span></div>
                </nav>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <header className="dashboard-header-simple">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
                        <Menu size={28} />
                    </button>
                    <h1>{t('dashboard')}</h1>
                    <button className="icon-btn notification-btn">
                        <Bell size={24} />
                        <span className="badge">2</span>
                    </button>
                </header>

                <div className="dashboard-layout">
                    {/* Hero Weather Section */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="weather-hero"
                    >
                        {locationAllowed && weather && forecastItems.length > 0 ? (
                            <div className="weather-content">
                                <div className="current-weather">
                                    <div className="weather-main-icon">
                                        {getWeatherIcon(
                                            forecastItems[0].weather[0].id,
                                            80,
                                            forecastItems[0].weather[0].id === 800 ? "spinning-sun" : "floating-cloud"
                                        )}
                                    </div>
                                    <div className="temp-display">
                                        <span className="big-temp">{Math.round(forecastItems[0].main.temp)}°C</span>
                                        <span className="weather-desc">
                                            {forecastItems[0].weather[0].main} • {t('today')}
                                        </span>
                                    </div>
                                </div>

                                <div className="forecast-row">
                                    {forecastItems.map((item, index) => (
                                        <div key={index} className="forecast-item">
                                            <span className="day-name">{getDayLabel(index)}</span>
                                            {getWeatherIcon(item.weather[0].id, 24)}
                                            <span className="forecast-temp">{Math.round(item.main.temp)}°</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="weather-loading">
                                <CloudSun size={64} className="floating-cloud" color="white" />
                                <p>{locationAllowed ? t('loadingWeather') : t('weatherError')}</p>
                            </div>
                        )}
                    </motion.div>

                    {/* Navigation Grid - 3 Columns */}
                    <div className="dashboard-grid-enhanced">
                        {menuItems.map((item, index) => (
                            <motion.div
                                key={item.id}
                                className="menu-card-enhanced"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.05, translateY: -5, boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <div className="card-icon-circle" style={{ backgroundColor: `${item.color}15` }}>
                                    <item.icon size={40} color={item.color} />
                                </div>
                                <h3>{item.label}</h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
