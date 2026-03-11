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
    const [agriStreak, setAgriStreak] = useState(0);
    const API_KEY = "a95bc74dd959caff7f8c7f1551945014";

    const user = JSON.parse(localStorage.getItem('user'));
    const farmerId = user?.id || user?._id;

    // Fetch AgriStreak score
    useEffect(() => {
        if (!farmerId) return;
        fetch(`/api/streak/${farmerId}`)
            .then(r => r.json())
            .then(data => { if (data.success) setAgriStreak(data.streak); })
            .catch(err => console.error('Streak fetch error:', err));
    }, [farmerId]);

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
        { id: 'yourCrop', icon: Sprout, label: t('yourCrop'), color: '#4CAF50', emoji: '🌱' },
        { id: 'aiAdvisory', icon: Bot, label: t('aiAdvisory'), color: '#2196F3', emoji: '🤖' },
        { id: 'pestDetection', icon: Bug, label: t('pestDetection'), color: '#f44336', emoji: '🛡️' },
        { id: 'marketTracking', icon: TrendingUp, label: t('marketTracking'), color: '#FF9800', emoji: '📈' },
        { id: 'loanDetails', icon: HandCoins, label: t('loanDetails'), color: '#9C27B0', emoji: '💰' },
        { id: 'sellCrops', icon: ShoppingCart, label: t('sellCrops'), color: '#795548', emoji: '🧺' },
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
                        <div key={item.id} className="nav-item" onClick={() => {
                            if (item.id === 'yourCrop') navigate('/your-crop');
                            if (item.id === 'loanDetails') navigate('/loan-details');
                            if (item.id === 'aiAdvisory') navigate('/ai-advisory');
                            if (item.id === 'pestDetection') navigate('/pest-detection');
                            if (item.id === 'marketTracking') navigate('/market-tracking');
                            setSidebarOpen(false);
                        }}>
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <motion.div
                            animate={agriStreak > 0 ? { scale: [1, 1.05, 1] } : {}}
                            transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '5px',
                                background: '#ff6d00', // Solid Professional Orange
                                color: 'white', borderRadius: '4px',
                                padding: '5px 12px', fontSize: '14px', fontWeight: '700',
                                boxShadow: '0 2px 8px rgba(255,109,0,0.3)',
                                cursor: 'default'
                            }}
                            title={t('agriStreak')}
                        >
                            🔥 {agriStreak}
                        </motion.div>
                        <button className="icon-btn notification-btn">
                            <Bell size={24} color="#333" />
                            <span className="badge">2</span>
                        </button>
                    </div>
                </header>

                <div className="dashboard-layout-horizontal">
                    {/* Hero Weather Section - Top Half */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="weather-hero-horizontal"
                    >
                        {locationAllowed && weather && forecastItems.length > 0 ? (
                            <div className="weather-content-horizontal">
                                <div className="current-weather-main">
                                    <div className="weather-main-icon-large">
                                        {getWeatherIcon(
                                            forecastItems[0].weather[0].id,
                                            120,
                                            forecastItems[0].weather[0].id === 800 ? "spinning-sun" : "floating-cloud"
                                        )}
                                    </div>
                                    <div className="temp-display-large">
                                        <div className="big-temp-horizontal">{Math.round(forecastItems[0].main.temp)}°C</div>
                                        <div className="weather-desc-horizontal">
                                            {forecastItems[0].weather[0].main} • {t('today')}
                                        </div>
                                    </div>
                                    <div className="weather-stats-horizontal">
                                        <div className="stat-item">
                                            <Droplets size={24} />
                                            <span>{forecastItems[0].main.humidity}%</span>
                                        </div>
                                        <div className="stat-item">
                                            <Wind size={24} />
                                            <span>{Math.round(forecastItems[0].wind.speed)} km/h</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="forecast-strip">
                                    {forecastItems.map((item, index) => (
                                        <div key={index} className="forecast-strip-item">
                                            <span className="day-abbr">{getDayLabel(index)}</span>
                                            {getWeatherIcon(item.weather[0].id, 32)}
                                            <span className="strip-temp">{Math.round(item.main.temp)}°</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="weather-loading">
                                <CloudSun size={80} className="floating-cloud" color="white" />
                                <p>{locationAllowed ? t('loadingWeather') : t('weatherError')}</p>
                            </div>
                        )}
                    </motion.div>

                    {/* Navigation Grid - Bottom Half */}
                    <div className="dashboard-bottom-grid">
                        {menuItems.map((item, index) => (
                            <motion.div
                                key={item.id}
                                className="menu-card-premium"
                                onClick={() => {
                                    if (item.id === 'yourCrop') navigate('/your-crop');
                                    if (item.id === 'loanDetails') navigate('/loan-details');
                                    if (item.id === 'aiAdvisory') navigate('/ai-advisory');
                                    if (item.id === 'pestDetection') navigate('/pest-detection');
                                    if (item.id === 'marketTracking') navigate('/market-tracking');
                                }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.05, translateY: -8, boxShadow: "0 15px 35px rgba(0,0,0,0.2)" }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <div className="card-icon-container">
                                    <span style={{ fontSize: '32px' }}>{item.emoji}</span>
                                </div>
                                <div className="card-label-premium">
                                    <h3>{item.label}</h3>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
