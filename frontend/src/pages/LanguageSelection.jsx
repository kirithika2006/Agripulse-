import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

const languages = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
];

const LanguageSelection = () => {
    const navigate = useNavigate();
    const { setLanguage, t } = useLanguage();

    const handleLanguageSelect = (langCode) => {
        setLanguage(langCode);
        navigate('/auth');
    };

    return (
        <div className="page-container language-page">
            <motion.h2
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="page-title"
            >
                {t('chooseLanguage')}
            </motion.h2>

            <div className="language-grid">
                {languages.map((lang, index) => (
                    <motion.button
                        key={lang.code}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.05, backgroundColor: '#fff9c4' }}
                        whileTap={{ scale: 0.95 }}
                        className="language-card"
                        onClick={() => handleLanguageSelect(lang.code)}
                    >
                        <span className="lang-native">{lang.native}</span>
                        <span className="lang-name">{lang.name}</span>
                    </motion.button>
                ))}
            </div>
        </div>
    );
};

export default LanguageSelection;
