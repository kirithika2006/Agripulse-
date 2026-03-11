import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    ChevronLeft, ShieldCheck, Phone, Lock,
    ArrowRight, Wallet, Calendar, Percent,
    Clock, CheckCircle2, AlertCircle
} from 'lucide-react';

const STATUS_CONFIG = {
    on_time: { label: 'paidOnTime', color: '#4CAF50', bg: '#E8F5E9', emoji: '✅' },
    early: { label: 'paidEarly', color: '#2196F3', bg: '#E3F2FD', emoji: '⚡' },
    late: { label: 'paidLate', color: '#FF9800', bg: '#FFF3E0', emoji: '⚠️' },
    missed: { label: 'missed', color: '#f44336', bg: '#FFEBEE', emoji: '❌' },
    pending: { label: 'pending', color: '#9E9E9E', bg: '#F5F5F5', emoji: '🕐' },
};

const LoanDetails = () => {
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const [step, setStep] = useState('loading'); // loading, consent, phone, otp, fetching, details
    const [loanData, setLoanData] = useState(null);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [emiHistory, setEmiHistory] = useState([]);
    const [streak, setStreak] = useState(0);
    const [streakMsg, setStreakMsg] = useState('');

    const user = JSON.parse(localStorage.getItem('user'));
    const farmerId = user?.id || user?._id;

    useEffect(() => {
        if (!farmerId) {
            navigate('/auth');
            return;
        }
        checkExistingLoan();
    }, [farmerId]);

    const checkExistingLoan = async () => {
        console.log("[DEBUG] Checking existing loan for farmer:", farmerId);
        try {
            const res = await fetch(`/api/loans/check/${farmerId}`);
            const data = await res.json();
            console.log("[DEBUG] Loan Check Result:", data);
            if (data.exists && data.loan) {
                console.log("[DEBUG] Using stored loan data");
                setLoanData(data.loan);
                setStep('details');
                fetchEmiHistoryAndStreak(data.loan._id);
            } else {
                console.log("[DEBUG] No existing loan found, showing consent");
                setStep('consent');
            }
        } catch (err) {
            console.error("[ERROR] Failed to check loan:", err);
            setStep('consent');
        }
    };

    const fetchEmiHistoryAndStreak = async (loanId) => {
        try {
            const [histRes, streakRes] = await Promise.all([
                fetch(`/api/emi/history/${farmerId}`),
                fetch(`/api/streak/${farmerId}`)
            ]);
            const histData = await histRes.json();
            const streakData = await streakRes.json();
            if (histData.success) setEmiHistory(histData.emiHistory || []);
            if (streakData.success) setStreak(streakData.streak);
        } catch (err) {
            console.error("[ERROR] Failed to load EMI/streak:", err);
        }
    };

    const handleConsent = (agreed) => {
        if (agreed) setStep('phone');
        else navigate('/dashboard');
    };

    const handlePhoneSubmit = (e) => {
        e.preventDefault();
        if (phoneNumber.length >= 10) {
            setStep('otp');
            setError('');
        } else {
            setError('Please enter a valid phone number');
        }
    };

    const handleOtpSubmit = (e) => {
        e.preventDefault();
        if (otp === '1100') {
            setStep('fetching');
            simulateSetuAA();
        } else {
            setError('Invalid OTP. Use 1100 for testing.');
        }
    };

    const simulateSetuAA = () => {
        setTimeout(async () => {
            const mockLoan = {
                farmerId,
                totalAmount: 150000,
                tenureMonths: 24,
                roi: 8.5,
                remainingRepayment: 85400,
                emiAmount: 6800,
                nextPaymentDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            };

            console.log("[DEBUG] Saving mock loan to DB:", mockLoan);
            try {
                const res = await fetch('/api/loans/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(mockLoan)
                });
                const data = await res.json();
                console.log("[DEBUG] Save API Response:", data);
                if (data.success) {
                    setLoanData(data.loan);
                    setStep('details');
                    fetchEmiHistoryAndStreak(data.loan._id);
                } else {
                    console.error("[ERROR] Save failed:", data.message);
                }
            } catch (err) {
                console.error("[ERROR] Network error during save:", err);
                setLoanData(mockLoan);
                setStep('details');
            }
        }, 2000);
    };

    const handleSimulatePay = async (monthIndex, payStatus) => {
        if (!loanData || !loanData._id) return;
        try {
            const res = await fetch('/api/emi/pay', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    farmerId,
                    loanId: loanData._id,
                    monthIndex,
                    status: payStatus
                })
            });
            const data = await res.json();
            if (data.success) {
                setStreak(data.streak);
                const delta = data.delta;
                let msg = '';
                if (delta > 0) {
                    msg = `🔥 AgriStreak +${delta} (${t('agriStreak')}: ${data.streak})`;
                } else {
                    msg = `❌ Missed — no streak change (${t('agriStreak')}: ${data.streak})`;
                }
                setStreakMsg(msg);
                setTimeout(() => setStreakMsg(''), 3500);

                // Refresh history
                const histRes = await fetch(`/api/emi/history/${farmerId}`);
                const histData = await histRes.json();
                if (histData.success) setEmiHistory(histData.emiHistory || []);
            }
        } catch (err) {
            console.error("[ERROR] EMI payment error:", err);
        }
    };

    const buildEmiSchedule = () => {
        if (!loanData) return [];
        const rows = [];
        for (let i = 1; i <= loanData.tenureMonths; i++) {
            const record = emiHistory.find(e => e.monthIndex === i);
            const dueDate = new Date(loanData.nextPaymentDate);
            dueDate.setMonth(dueDate.getMonth() + (i - 1));
            const isPast = dueDate < new Date();
            rows.push({
                monthIndex: i,
                dueDate,
                status: record ? record.status : (isPast ? 'missed' : 'pending'),
                paidDate: record?.paidDate || null,
                isPast,
            });
        }
        return rows;
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString(language, {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    const calculateDaysLeft = (dateStr) => {
        const diff = new Date(dateStr) - new Date();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    const emiSchedule = buildEmiSchedule();
    const paidCount = emiSchedule.filter(e => ['on_time', 'early', 'late'].includes(e.status)).length;

    return (
        <div className="dashboard-container">
            <div className="main-content" style={{ padding: '20px' }}>
                <header className="dashboard-header-simple">
                    <button className="menu-btn" onClick={() => navigate('/dashboard')}>
                        <ChevronLeft size={28} />
                    </button>
                    <h1>{t('loanDetails')}</h1>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '5px',
                        background: 'linear-gradient(135deg,#ff6d00,#ff9100)',
                        color: 'white', borderRadius: '20px',
                        padding: '5px 12px', fontSize: '14px', fontWeight: '700',
                        boxShadow: '0 2px 10px rgba(255,109,0,0.4)'
                    }}>🔥 {streak}</div>
                </header>

                {/* Streak feedback toast */}
                <AnimatePresence>
                    {streakMsg && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                            style={{
                                position: 'fixed', top: '70px', left: '50%', transform: 'translateX(-50%)',
                                background: streakMsg.includes('📉') ? '#f44336' : '#4CAF50',
                                color: 'white', padding: '10px 22px', borderRadius: '30px',
                                fontWeight: '700', zIndex: 9999, boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                            }}
                        >{streakMsg}</motion.div>
                    )}
                </AnimatePresence>

                <div className="loan-details-wrapper" style={{ marginTop: '20px', maxWidth: '600px', margin: '20px auto' }}>
                    <AnimatePresence mode="wait">
                        {step === 'loading' && (
                            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="status-container">
                                <div className="loader"></div>
                            </motion.div>
                        )}

                        {step === 'consent' && (
                            <motion.div key="consent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="loan-card-enhanced">
                                <div className="icon-badge"><ShieldCheck size={48} color="#9C27B0" /></div>
                                <h2>{t('loanConsent')}</h2>
                                <p>{t('loanConsentDesc')}</p>
                                <div className="btn-group">
                                    <button className="btn-primary" onClick={() => handleConsent(true)}>{t('allowAccess')}</button>
                                    <button className="btn-secondary" onClick={() => handleConsent(false)}>{t('denyAccess')}</button>
                                </div>
                            </motion.div>
                        )}

                        {step === 'phone' && (
                            <motion.div key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="loan-card-enhanced">
                                <div className="icon-badge"><Phone size={40} color="#9C27B0" /></div>
                                <h2>{t('phone')}</h2>
                                <p>{t('enterPhoneForLoan')}</p>
                                <form onSubmit={handlePhoneSubmit} className="loan-form">
                                    <input type="tel" placeholder="91XXXXXXXX" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="loan-input" />
                                    {error && <p className="error-text">{error}</p>}
                                    <button type="submit" className="btn-primary">{t('next')} <ArrowRight size={18} /></button>
                                </form>
                            </motion.div>
                        )}

                        {step === 'otp' && (
                            <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="loan-card-enhanced">
                                <div className="icon-badge"><Lock size={40} color="#9C27B0" /></div>
                                <h2>{t('otp')}</h2>
                                <p>{t('loanOtpSent')}</p>
                                <form onSubmit={handleOtpSubmit} className="loan-form">
                                    <input type="text" placeholder="1100" value={otp} onChange={(e) => setOtp(e.target.value)} className="loan-input" maxLength={4} />
                                    {error && <p className="error-text">{error}</p>}
                                    <button type="submit" className="btn-primary">{t('verify')}</button>
                                </form>
                            </motion.div>
                        )}

                        {step === 'fetching' && (
                            <motion.div key="fetching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="status-container">
                                <div className="loader" style={{ borderColor: '#9C27B0', borderTopColor: 'transparent' }}></div>
                                <p>{t('loanVerified')}</p>
                            </motion.div>
                        )}

                        {step === 'details' && loanData && (
                            <motion.div key="details" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="details-container">
                                <div className="success-banner">
                                    <CheckCircle2 size={20} /> {t('fetchSuccess')}
                                </div>

                                <div className="stats-grid">
                                    <div className="stat-card">
                                        <Wallet size={24} color="#9C27B0" />
                                        <span>{t('totalLoan')}</span>
                                        <p>₹{loanData.totalAmount.toLocaleString()}</p>
                                    </div>
                                    <div className="stat-card">
                                        <Calendar size={24} color="#9C27B0" />
                                        <span>{t('tenure')}</span>
                                        <p>{loanData.tenureMonths} {t('months')}</p>
                                    </div>
                                    <div className="stat-card">
                                        <Percent size={24} color="#9C27B0" />
                                        <span>{t('roiLabel')}</span>
                                        <p>{loanData.roi}%</p>
                                    </div>
                                    <div className="stat-card">
                                        <Clock size={24} color="#9C27B0" />
                                        <span>{t('emiLabel')}</span>
                                        <p>₹{loanData.emiAmount.toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="repayment-card">
                                    <h3>{t('remainingRepayment')}</h3>
                                    <div className="progress-bar-container">
                                        <div className="progress-bar-fill" style={{ width: `${(loanData.remainingRepayment / loanData.totalAmount) * 100}%` }}></div>
                                    </div>
                                    <p className="remaining-amt">₹{loanData.remainingRepayment.toLocaleString()}</p>
                                </div>

                                <div className="reminder-card">
                                    <AlertCircle size={24} color="#FF9800" />
                                    <div className="reminder-text">
                                        <p>{t('nextDue')} <strong>{formatDate(loanData.nextPaymentDate)}</strong></p>
                                        <span>{calculateDaysLeft(loanData.nextPaymentDate)}{t('daysLeft')} ₹{loanData.emiAmount}</span>
                                    </div>
                                </div>

                                {/* ========= EMI Payment History ========= */}
                                <div className="emi-history-section">
                                    <div className="emi-section-header">
                                        <h2>{t('emiHistory')}</h2>
                                        <div className="streak-summary">
                                            <span>🔥 {streak}</span>
                                            <span className="paid-count">{paidCount}/{loanData.tenureMonths} {t('months')}</span>
                                        </div>
                                    </div>

                                    <div className="emi-list">
                                        {emiSchedule.map((emi) => {
                                            const cfg = STATUS_CONFIG[emi.status] || STATUS_CONFIG.pending;
                                            const isPending = emi.status === 'pending';
                                            return (
                                                <motion.div
                                                    key={emi.monthIndex}
                                                    className="emi-row"
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: emi.monthIndex * 0.03 }}
                                                    style={{ borderLeft: `4px solid ${cfg.color}`, background: cfg.bg }}
                                                >
                                                    <div className="emi-row-left">
                                                        <span className="emi-month-badge">{t('month')} {emi.monthIndex}</span>
                                                        <span className="emi-due-date">{formatDate(emi.dueDate)}</span>
                                                        {emi.paidDate && (
                                                            <span className="emi-paid-date">✔ {formatDate(emi.paidDate)}</span>
                                                        )}
                                                    </div>
                                                    <div className="emi-row-right">
                                                        <span className="emi-status-badge" style={{ color: cfg.color, background: 'white' }}>
                                                            {cfg.emoji} {t(cfg.label)}
                                                        </span>
                                                        {isPending && (
                                                            <div className="simulate-btns">
                                                                <button className="sim-btn sim-on-time" onClick={() => handleSimulatePay(emi.monthIndex, 'on_time')}>✅</button>
                                                                <button className="sim-btn sim-early" onClick={() => handleSimulatePay(emi.monthIndex, 'early')}>⚡</button>
                                                                <button className="sim-btn sim-late" onClick={() => handleSimulatePay(emi.monthIndex, 'late')}>⚠️</button>
                                                                <button className="sim-btn sim-missed" onClick={() => handleSimulatePay(emi.monthIndex, 'missed')}>❌</button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>

                                    <p className="emi-hint"><i>💡 Tap ✅⚡⚠️❌ to simulate payment status</i></p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .status-container { text-align: center; padding: 40px; }
                .loader { width: 48px; height: 48px; border: 5px solid #eee; border-top: 5px solid #9C27B0; border-radius: 50%; display: inline-block; animation: rotation 1s linear infinite; }
                @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                
                .loan-card-enhanced { background: white; padding: 30px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); text-align: center; border: 1px solid #f0f0f0; }
                .icon-badge { margin-bottom: 20px; display: flex; justify-content: center; }
                .loan-card-enhanced h2 { margin-bottom: 10px; color: #333; }
                .loan-card-enhanced p { color: #666; margin-bottom: 25px; line-height: 1.5; }
                
                .btn-group { display: flex; gap: 15px; justify-content: center; }
                .btn-primary { background: #9C27B0; color: white; border: none; padding: 12px 25px; border-radius: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: 0.3s; }
                .btn-primary:hover { background: #7B1FA2; transform: translateY(-2px); }
                .btn-secondary { background: #f5f5f5; color: #666; border: none; padding: 12px 25px; border-radius: 12px; font-weight: 600; cursor: pointer; transition: 0.3s; }
                
                .loan-form { display: flex; flex-direction: column; gap: 15px; }
                .loan-input { padding: 15px; border-radius: 12px; border: 2px solid #eee; font-size: 16px; outline: none; transition: 0.3s; }
                .loan-input:focus { border-color: #9C27B0; }
                .error-text { color: #f44336; font-size: 14px; margin-top: -10px; }
                
                .details-container { display: flex; flex-direction: column; gap: 20px; }
                .success-banner { background: #E8F5E9; color: #2E7D32; padding: 12px; border-radius: 12px; display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
                .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
                .stat-card { background: white; padding: 20px; border-radius: 15px; border: 1px solid #f0f0f0; display: flex; flex-direction: column; gap: 8px; }
                .stat-card span { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
                .stat-card p { font-size: 18px; font-weight: 700; color: #333; }
                
                .repayment-card { background: white; padding: 20px; border-radius: 15px; border: 1px solid #f0f0f0; }
                .repayment-card h3 { font-size: 14px; margin-bottom: 12px; color: #666; }
                .progress-bar-container { background: #f0f0f0; height: 10px; border-radius: 5px; overflow: hidden; margin-bottom: 8px; }
                .progress-bar-fill { background: #9C27B0; height: 100%; border-radius: 5px; }
                .remaining-amt { text-align: right; font-weight: 700; color: #9C27B0; }
                
                .reminder-card { background: #FFF3E0; border: 1px solid #FFE0B2; padding: 20px; border-radius: 15px; display: flex; gap: 15px; align-items: center; }
                .reminder-text p { font-size: 15px; color: #E65100; margin-bottom: 4px; }
                .reminder-text span { font-size: 14px; color: #F57C00; font-weight: 500; }

                /* EMI History */
                .emi-history-section { background: white; border-radius: 20px; padding: 20px; border: 1px solid #f0f0f0; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
                .emi-section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
                .emi-section-header h2 { font-size: 16px; font-weight: 700; color: #333; margin: 0; }
                .streak-summary { display: flex; align-items: center; gap: 10px; }
                .streak-summary span:first-child { background: linear-gradient(135deg,#ff6d00,#ff9100); color: white; border-radius: 14px; padding: 3px 10px; font-weight: 700; font-size: 14px; }
                .paid-count { font-size: 12px; color: #888; }
                .emi-list { display: flex; flex-direction: column; gap: 8px; max-height: 420px; overflow-y: auto; padding-right: 4px; }
                .emi-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; border-left-width: 4px; border-left-style: solid; gap: 10px; }
                .emi-row-left { display: flex; flex-direction: column; gap: 2px; }
                .emi-month-badge { font-size: 13px; font-weight: 700; color: #333; }
                .emi-due-date { font-size: 11px; color: #888; }
                .emi-paid-date { font-size: 11px; color: #4CAF50; }
                .emi-row-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
                .emi-status-badge { font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 8px; white-space: nowrap; }
                .simulate-btns { display: flex; gap: 5px; }
                .sim-btn { border: none; background: white; border-radius: 8px; padding: 4px 7px; font-size: 15px; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,0.12); transition: transform 0.15s; }
                .sim-btn:hover { transform: scale(1.18); }
                .emi-hint { font-size: 11px; color: #aaa; text-align: center; margin-top: 10px; }
            ` }} />
        </div>
    );
};

export default LoanDetails;
