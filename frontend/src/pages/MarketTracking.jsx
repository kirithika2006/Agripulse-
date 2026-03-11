import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, LayoutDashboard, TrendingUp, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import CropCard from '../components/CropCard';
import MarketChart from '../components/MarketChart';
import './MarketTracking.css';

const MarketTracking = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [crops, setCrops] = useState([]);
    const [selectedCrop, setSelectedCrop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Auth guard
    useEffect(() => {
        const user = localStorage.getItem('user');
        if (!user) {
            navigate('/');
        }
    }, [navigate]);

    useEffect(() => {
        fetchMarketData();
    }, []);

    const fetchMarketData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get('/api/market/crops');
            setCrops(response.data);
            if (response.data.length > 0) {
                setSelectedCrop(response.data[0]);
            }
        } catch (err) {
            console.error('[MarketTracking]', err);
            setError(t('errorMarket'));
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="mt-page loading">
                <div className="mt-spinner"></div>
                <p>{t('loadingMarket')}</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mt-page error">
                <AlertCircle size={48} color="#d32f2f" />
                <h2>{t('errorMarket')}</h2>
                <button onClick={fetchMarketData} className="mt-btn-retry">Retry</button>
            </div>
        );
    }

    return (
        <div className="mt-page">
            <header className="mt-header">
                <button className="mt-back-btn" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft size={20} />
                    <span>{t('pdBack')}</span>
                </button>
                <div className="mt-header-title">
                    <TrendingUp size={28} color="#2E7D32" />
                    <h1>{t('mtTitle')}</h1>
                </div>
                <div style={{ width: '100px' }} />
            </header>

            <main className="mt-main mt-fade-in">
                <div className="mt-hero mt-card">
                    <h2>{t('mtTitle')}</h2>
                    <p>{t('mtSubtitle')}</p>
                </div>

                <section className="mt-crop-selection">
                    <h3 className="mt-section-title">{t('selectCrop')}</h3>
                    <div className="mt-crop-grid">
                        {crops.map((crop) => (
                            <CropCard
                                key={crop.id}
                                crop={crop}
                                isSelected={selectedCrop?.id === crop.id}
                                onSelect={setSelectedCrop}
                                t={t}
                            />
                        ))}
                    </div>
                </section>

                {selectedCrop && (
                    <div className="mt-details-section">
                        {/* Price Comparison */}
                        <div className="mt-comparison mt-card">
                            <h3 className="mt-comparison-title">{t('priceDiff')}</h3>
                            <div className="mt-comparison-grid">
                                <div className="mt-comparison-item city">
                                    <span className="emoji">🏙️</span>
                                    <h4>{t('cityMarket')}</h4>
                                    <span className="price">₹{selectedCrop.cityPrice}</span>
                                    <span className="unit">/kg</span>
                                </div>

                                <div className="mt-vs-badge">VS</div>

                                <div className="mt-comparison-item village">
                                    <span className="emoji">🏡</span>
                                    <h4>{t('villageMarket')}</h4>
                                    <span className="price">₹{selectedCrop.villagePrice}</span>
                                    <span className="unit">/kg</span>
                                </div>
                            </div>
                        </div>

                        {/* Chart Component */}
                        <MarketChart data={selectedCrop.priceTrends} t={t} />

                        {/* Recommendation */}
                        <div className="mt-recommendation mt-card">
                            <h3>{t('recommendations')}</h3>
                            <div className="mt-rec-content">
                                <div className="mt-rec-icon">💡</div>
                                <div className="mt-rec-text">
                                    {selectedCrop.cityPrice > selectedCrop.villagePrice ? (
                                        <>
                                            <strong>{t('sellNow')}</strong>
                                            <p>{t('earnMore')} <span className="highlight">₹{selectedCrop.cityPrice - selectedCrop.villagePrice}</span> {t('inCityMarket')}</p>
                                        </>
                                    ) : (
                                        <>
                                            <strong>{t('waitForBetter')}</strong>
                                            <p>{t('currentDiff')} ₹{Math.abs(selectedCrop.cityPrice - selectedCrop.villagePrice)}. {t('checkAgain')}</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MarketTracking;
