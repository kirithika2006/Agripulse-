import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Lock, CheckCircle } from 'lucide-react';

const PasswordSetup = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useLanguage();

    // Retrieve data passed from Auth page
    const { name, phoneNumber } = location.state || {};

    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showRedirect, setShowRedirect] = useState(false);

    // Redirect if no user data (e.g., direct access)
    useEffect(() => {
        if (!name || !phoneNumber) {
            navigate('/auth');
        }
    }, [name, phoneNumber, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('Password must be at least 6 characters'); // Could localize this too
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phoneNumber, password, language: localStorage.getItem('language') || 'en' })
            });
            const data = await response.json();

            if (response.ok) {
                // Save user to localStorage for session persistence
                localStorage.setItem('user', JSON.stringify(data.user));

                // Determine language from user context or backend if persisted
                // For now, we use current context language
                setShowRedirect(true);

                // Show message for 2 seconds then redirect
                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container auth-page">
            <motion.div
                className="auth-card"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
            >
                <h2 className="auth-title">{t('setupPassword')}</h2>
                <p className="subtitle">{t('secureAccount')} {phoneNumber}</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <Lock size={20} className="input-icon" />
                        <input
                            type="password"
                            placeholder={t('enterPassword')}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="error-msg">{error}</p>}

                    {/* Success/Redirect Message */}
                    <AnimatePresence>
                        {showRedirect && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="success-message"
                                style={{ color: '#2E7D32', fontWeight: 'bold', marginTop: '1rem' }}
                            >
                                <CheckCircle size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />
                                {t('registrationSuccess')} <br />
                                {t('redirecting')}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {!showRedirect && (
                        <button type="submit" className="primary-btn" disabled={loading}>
                            {loading ? t('saving') : t('submit')} <CheckCircle size={20} />
                        </button>
                    )}
                </form>
            </motion.div>
        </div>
    );
};

export default PasswordSetup;
