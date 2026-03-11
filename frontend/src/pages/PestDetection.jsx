import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bug, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import ImageUpload from '../components/ImageUpload';
import DetectionResult from '../components/DetectionResult';
import './PestDetection.css';

const PestDetection = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Auth guard — redirect if not logged in
    useEffect(() => {
        const user = localStorage.getItem('user');
        if (!user) {
            navigate('/');
        }
    }, [navigate]);

    const handleScan = async (file) => {
        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await axios.post('/api/detect', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.data.success) {
                // Brief delay for UX
                setTimeout(() => {
                    setResult(response.data.result);
                    setLoading(false);
                }, 1500);
            } else {
                setError(t('pdErrorDetection'));
                setLoading(false);
            }
        } catch (err) {
            console.error('[PestDetection]', err);
            setError(t('pdErrorConnect'));
            setLoading(false);
        }
    };

    const handleReset = () => {
        setResult(null);
        setError(null);
    };

    return (
        <div className='pd-page'>
            {/* Page Header */}
            <header className='pd-header'>
                <button className='pd-back-btn' onClick={() => navigate('/dashboard')}>
                    <ArrowLeft size={20} />
                    <span>{t('pdBack')}</span>
                </button>
                <div className='pd-header-title'>
                    <Bug size={28} color='#f44336' />
                    <h1>{t('pdTitle')}</h1>
                </div>
                <div style={{ width: '100px' }} /> {/* Spacer for balance */}
            </header>

            {/* Main Content */}
            <main className='pd-main'>
                {loading ? (
                    <div className='pd-loading-container pd-fade-in'>
                        <div className='pd-spinner' />
                        <p className='pd-scanning-text'>{t('pdScanning')}</p>
                    </div>
                ) : result ? (
                    <DetectionResult result={result} onReset={handleReset} t={t} />
                ) : (
                    <div className='pd-upload-section pd-fade-in'>
                        <div className='pd-intro'>
                            <p className='pd-intro-text'>{t('pdDescription')}</p>
                        </div>
                        <ImageUpload onScan={handleScan} t={t} />
                        {error && <p className='pd-error-msg'>{error}</p>}

                        {/* Feature Cards */}
                        <div className='pd-features-grid'>
                            <div className='pd-feature-card'>
                                <div className='pd-feature-icon'>⚡</div>
                                <h3>{t('pdFeat1Title')}</h3>
                                <p>{t('pdFeat1Desc')}</p>
                            </div>
                            <div className='pd-feature-card'>
                                <div className='pd-feature-icon'>🌿</div>
                                <h3>{t('pdFeat2Title')}</h3>
                                <p>{t('pdFeat2Desc')}</p>
                            </div>
                            <div className='pd-feature-card'>
                                <div className='pd-feature-icon'>🌍</div>
                                <h3>{t('pdFeat3Title')}</h3>
                                <p>{t('pdFeat3Desc')}</p>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PestDetection;
