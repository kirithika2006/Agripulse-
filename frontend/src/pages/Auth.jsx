import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Phone, Lock, User, ArrowRight, Check, LogIn } from 'lucide-react';

const Auth = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [step, setStep] = useState(1); // 1: Phone, 2: OTP, 3: Password (Login), 4: Register Prompt
    const [formData, setFormData] = useState({
        name: '',
        phoneNumber: '',
        otp: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleNext = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Check if user exists
        try {
            const res = await fetch('/api/check-user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: formData.phoneNumber })
            });
            const data = await res.json();

            if (data.exists) {
                // User exists, prompt to sign in
                setStep(4); // "Already registered" prompt
            } else {
                // User new, send OTP
                sendOTP();
            }
        } catch (err) {
            setError('Network Error: Please ensure the backend server is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    const sendOTP = async () => {
        try {
            const response = await fetch('/api/otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: formData.phoneNumber })
            });
            if (response.ok) {
                setStep(2); // Go to OTP
            } else {
                setError('Failed to send OTP');
            }
        } catch (err) {
            setError('Network error');
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('/api/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: formData.phoneNumber, otp: formData.otp })
            });
            const data = await response.json();

            if (data.success) {
                navigate('/password-setup', {
                    state: {
                        name: formData.name,
                        phoneNumber: formData.phoneNumber
                    }
                });
            } else {
                setError(data.message || 'Invalid OTP');
            }
        } catch (err) {
            setError('Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: formData.phoneNumber, password: formData.password })
            });
            const data = await response.json();

            if (data.success) {
                // Save user to localStorage for session persistence
                localStorage.setItem('user', JSON.stringify(data.user));
                navigate('/dashboard');
            } else {
                setError(t('invalidCredentials'));
            }
        } catch (err) {
            setError('Login failed');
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
                <h2 className="auth-title">{step === 3 ? t('welcomeBack') : t('login')}</h2>

                <AnimatePresence mode="wait">

                    {/* Step 1: Phone Entry */}
                    {step === 1 && (
                        <motion.form key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleNext} className="auth-form">
                            <div className="input-group">
                                <User size={20} className="input-icon" />
                                <input type="text" name="name" placeholder={t('name')} value={formData.name} onChange={handleChange} required />
                            </div>
                            <div className="input-group">
                                <Phone size={20} className="input-icon" />
                                <input type="tel" name="phoneNumber" placeholder={t('phone')} value={formData.phoneNumber} onChange={handleChange} required />
                            </div>
                            {error && <p className="error-msg">{error}</p>}
                            <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Checking...' : t('next')} <ArrowRight size={18} /></button>
                        </motion.form>
                    )}

                    {/* Step 4: User Exists Prompt */}
                    {step === 4 && (
                        <motion.div key="step4" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="auth-form">
                            <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#2E7D32', marginBottom: '1rem' }}>
                                {t('alreadyRegistered')}
                            </p>
                            <button className="primary-btn" onClick={() => setStep(3)}>
                                {t('kindlySignIn')} <LogIn size={18} />
                            </button>
                            <button className="text-link" onClick={() => setStep(1)}>{t('changeNumber')}</button>
                        </motion.div>
                    )}

                    {/* Step 3: Password Login */}
                    {step === 3 && (
                        <motion.form key="step3" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleLogin} className="auth-form">
                            <p className="subtitle">{formData.phoneNumber}</p>
                            <div className="input-group">
                                <Lock size={20} className="input-icon" />
                                <input type="password" name="password" placeholder={t('enterPassword')} value={formData.password} onChange={handleChange} required />
                            </div>
                            {error && <p className="error-msg">{error}</p>}
                            <button type="submit" className="primary-btn" disabled={loading}>{loading ? 'Logging in...' : t('signIn')} <LogIn size={18} /></button>
                            <button type="button" className="text-link" onClick={() => setStep(1)}>{t('changeNumber')}</button>
                        </motion.form>
                    )}

                    {/* Step 2: OTP (New Users) */}
                    {step === 2 && (
                        <motion.form key="step2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleVerifyOTP} className="auth-form">
                            <p className="otp-sent-text">OTP sent to {formData.phoneNumber}</p>
                            <div className="input-group">
                                <Lock size={20} className="input-icon" />
                                <input type="text" name="otp" placeholder={t('otp')} value={formData.otp} onChange={handleChange} required />
                            </div>
                            {error && <p className="error-msg">{error}</p>}
                            <button type="submit" className="primary-btn success-btn" disabled={loading}>{loading ? 'Verifying...' : t('verify')} <Check size={18} /></button>
                            <button type="button" className="text-link" onClick={() => setStep(1)}>{t('changeNumber')}</button>
                        </motion.form>
                    )}

                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default Auth;
