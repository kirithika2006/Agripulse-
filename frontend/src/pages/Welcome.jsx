import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Leaf } from 'lucide-react';

const Welcome = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    return (
        <div className="page-container welcome-page">
            <motion.div
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="logo-container"
            >
                <div className="logo-circle">
                    <Leaf size={64} color="#2e7d32" />
                </div>
                <h1 className="app-title">Agripulse</h1>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="welcome-text"
            >
                <p>{t('welcome')}</p>
            </motion.div>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="floating-btn next-btn"
                onClick={() => navigate('/language')}
            >
                {t('next')}
            </motion.button>
        </div>
    );
};

export default Welcome;
