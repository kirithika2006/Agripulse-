import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import CropSelector from '../../components/YourCrop/CropSelector';
import FarmForm from '../../components/YourCrop/FarmForm';
import axios from 'axios';
import './YourCrop.css';

export default function YourCrop() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [step, setStep] = useState('crop'); // crop | form | loading
    const [selectedCrop, setSelectedCrop] = useState(null);
    const [error, setError] = useState(null);

    const handleCropSelect = (cropId) => {
        setSelectedCrop(cropId);
        setStep('form');
    };

    const handleFormSubmit = async (farmData) => {
        setStep('loading');
        setError(null);
        try {
            // First, fetch weather for the location
            const weatherRes = await axios.get(`http://localhost:5000/api/your-crop/weather?city=${farmData.location}`);
            const weather = weatherRes.data;

            // Then, get recommendations
            const recommendationsRes = await axios.post('http://localhost:5000/api/your-crop/recommendations', {
                crop: selectedCrop,
                farmData,
                weather
            });

            // Navigate to results page with data
            navigate('/your-crop-results', {
                state: {
                    crop: selectedCrop,
                    weather,
                    results: recommendationsRes.data
                }
            });
        } catch (err) {
            console.error('Error fetching crop data:', err);
            setError(t('yc_error_fetching') || 'Error connecting to server. Please try again.');
            setStep('form');
        }
    };

    return (
        <div className="your-crop-page">
            <div className="your-crop-container">
                {step === 'crop' && (
                    <CropSelector onSelect={handleCropSelect} onBack={() => navigate('/dashboard')} />
                )}

                {step === 'form' && (
                    <FarmForm
                        onSubmit={handleFormSubmit}
                        onBack={() => setStep('crop')}
                    />
                )}

                {step === 'loading' && (
                    <div className="loading-screen">
                        <div className="loading-spinner"></div>
                        <p className="loading-text">{t('yc_loading')}</p>
                        <p className="loading-subText">{t('yc_loading_sub')}</p>
                    </div>
                )}

                {error && <div className="error-msg">{error}</div>}
            </div>
        </div>
    );
}
