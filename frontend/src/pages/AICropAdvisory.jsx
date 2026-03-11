import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Tesseract from 'tesseract.js';
import {
    ArrowLeft, Upload, Camera, TestTube, Mountain, CloudSun,
    Search, Loader2, CheckCircle2, AlertCircle, Bot
} from 'lucide-react';
import './AICropAdvisory.css';

const WEATHER_KEY = 'a95bc74dd959caff7f8c7f1551945014';

const CROP_DB = [
    {
        name: 'Rice', emoji: '🌾',
        score: (n, p, k, soil, t, h, r) => { let s = 55; if (soil === 'loamy') s += 18; else if (soil === 'clay') s += 10; if (t >= 20 && t <= 30) s += 15; else if (t >= 18 && t <= 32) s += 8; if (n > 70) s += 10; if (h > 60) s += 7; if (r > 0) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'clay') rs.push('soilRetains'); if (t >= 20 && t <= 30) rs.push('tempOptimal'); if (n > 70) rs.push('highN'); if (h > 60) rs.push('goodHum'); if (r > 0) rs.push('rainAvail'); return rs; }
    },
    {
        name: 'Wheat', emoji: '🌿',
        score: (n, p, k, soil, t, h, r) => { let s = 52; if (soil === 'clay') s += 18; else if (soil === 'loamy') s += 10; if (t >= 15 && t <= 25) s += 16; else if (t >= 12 && t <= 28) s += 8; if (n > 60) s += 10; if (p > 30) s += 5; if (h >= 40 && h <= 65) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'clay' || soil === 'loamy') rs.push('soilIdeal'); if (t >= 15 && t <= 25) rs.push('tempCool'); if (n > 60) rs.push('adequateN'); if (p > 30) rs.push('highP'); return rs; }
    },
    {
        name: 'Maize', emoji: '🌽',
        score: (n, p, k, soil, t, h, r) => { let s = 48; if (soil === 'loamy' || soil === 'red') s += 14; if (t >= 20 && t <= 35) s += 14; if (p > 35) s += 14; if (k > 35) s += 10; if (h >= 50 && h <= 75) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'red') rs.push('soilWellDrained'); if (t >= 20 && t <= 35) rs.push('tempWarm'); if (p > 35) rs.push('highP'); if (k > 35) rs.push('highK'); return rs; }
    },
    {
        name: 'Groundnut', emoji: '🥜',
        score: (n, p, k, soil, t, h, r) => { let s = 48; if (soil === 'sandy') s += 20; else if (soil === 'red') s += 10; if (t > 25 && t <= 35) s += 16; else if (t > 22) s += 8; if (p > 30) s += 10; if (k > 30) s += 6; if (h < 65) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'sandy' || soil === 'red') rs.push('soilForPods'); if (t > 25) rs.push('tempWarm'); if (p > 30) rs.push('highP'); if (h < 65) rs.push('lowHum'); return rs; }
    },
    {
        name: 'Sugarcane', emoji: '🎋',
        score: (n, p, k, soil, t, h, r) => { let s = 42; if (soil === 'black' || soil === 'loamy') s += 15; if (t > 28) s += 16; else if (t > 24) s += 8; if (n > 75) s += 14; if (h > 65) s += 10; if (r > 0) s += 8; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'black' || soil === 'loamy') rs.push('soilRetains'); if (t > 28) rs.push('tempHot'); if (n > 75) rs.push('highN'); if (h > 65) rs.push('goodHum'); return rs; }
    },
    {
        name: 'Cotton', emoji: '🌸',
        score: (n, p, k, soil, t, h, r) => { let s = 42; if (soil === 'black') s += 22; else if (soil === 'red') s += 8; if (t > 25 && t <= 38) s += 14; if (k > 35) s += 12; if (n > 60) s += 10; if (h < 65) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'black') rs.push('soilIdeal'); if (t > 25 && t <= 38) rs.push('tempWarm'); if (k > 35) rs.push('highK'); if (n > 60) rs.push('highN'); return rs; }
    },
    {
        name: 'Soybean', emoji: '🫘',
        score: (n, p, k, soil, t, h, r) => { let s = 46; if (soil === 'loamy' || soil === 'clay') s += 14; if (t >= 20 && t <= 30) s += 12; if (p > 35) s += 14; if (h > 55) s += 10; if (r > 0) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'clay') rs.push('soilIdeal'); if (t >= 20 && t <= 30) rs.push('tempOptimal'); if (p > 35) rs.push('highP'); if (h > 55) rs.push('goodHum'); return rs; }
    },
    {
        name: 'Millets', emoji: '🌾',
        score: (n, p, k, soil, t, h, r) => { let s = 50; if (soil === 'sandy' || soil === 'red') s += 20; if (t > 25 && t <= 38) s += 15; if (n < 60) s += 10; if (k > 30) s += 6; if (h < 60) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'sandy' || soil === 'red') rs.push('soilWellDrained'); if (t > 25) rs.push('tempWarm'); if (n < 60) rs.push('fixesN'); return rs; }
    },
    {
        name: 'Tomato', emoji: '🍅',
        score: (n, p, k, soil, t, h, r) => { let s = 44; if (soil === 'loamy') s += 15; else if (soil === 'red') s += 10; if (t >= 20 && t <= 28) s += 15; if (p > 35) s += 12; if (k > 35) s += 8; if (h >= 50 && h <= 70) s += 7; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'red') rs.push('soilIdeal'); if (t >= 20 && t <= 28) rs.push('tempOptimal'); if (p > 35 && k > 35) rs.push('highNPK'); return rs; }
    },
    {
        name: 'Potato', emoji: '🥔',
        score: (n, p, k, soil, t, h, r) => { let s = 42; if (soil === 'loamy' || soil === 'sandy') s += 15; if (t >= 15 && t <= 22) s += 16; if (k > 40) s += 15; if (p > 35) s += 8; if (h >= 60 && h <= 80) s += 5; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'sandy') rs.push('soilForTubers'); if (t >= 15 && t <= 22) rs.push('tempCool'); if (k > 40) rs.push('highK'); return rs; }
    },
    {
        name: 'Onion', emoji: '🧅',
        score: (n, p, k, soil, t, h, r) => { let s = 41; if (soil === 'loamy' || soil === 'sandy') s += 14; if (t >= 15 && t <= 25) s += 13; if (p > 30) s += 10; if (k > 30) s += 8; if (h < 60) s += 8; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'sandy') rs.push('soilWellDrained'); if (t >= 15 && t <= 25) rs.push('tempModerate'); if (h < 60) rs.push('lowHum'); return rs; }
    },
    {
        name: 'Pulses', emoji: '🫘',
        score: (n, p, k, soil, t, h, r) => { let s = 46; if (soil === 'loamy' || soil === 'clay') s += 12; if (t >= 18 && t <= 28) s += 13; if (p > 30) s += 10; if (n < 70) s += 10; if (h >= 45 && h <= 65) s += 6; return s; },
        reason: (soil, t, n, p, k, h, r) => { let rs = []; if (soil === 'loamy' || soil === 'clay') rs.push('soilIdeal'); if (n < 70) rs.push('fixesN'); if (t >= 18 && t <= 28) rs.push('tempSuitable'); return rs; }
    }
];

function scoreCrops(n, p, k, soil, temp, hum, rain, sf, md, preferred) {
    let scored = CROP_DB.map(c => ({
        name: c.name, emoji: c.emoji,
        score: Math.min(100, c.score(n, p, k, soil, temp, hum, rain)),
        reason: c.reason(soil, temp, n, p, k, hum, rain)
    }));
    if (preferred) scored = scored.map(c => c.name === preferred ? { ...c, score: Math.min(100, c.score + 10) } : c);
    return scored.sort((a, b) => b.score - a.score).slice(0, 5);
}

const AICropAdvisory = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();

    const [lang] = useState(localStorage.getItem('language') || 'en');

    const [npk, setNpk] = useState(null);
    const [preview, setPreview] = useState(null);
    const [ocrStatus, setOcrStatus] = useState(null); // {type, msg}
    const [showManual, setShowManual] = useState(false);
    const [manN, setManN] = useState('');
    const [manP, setManP] = useState('');
    const [manK, setManK] = useState('');

    const [soil, setSoil] = useState('loamy');
    const [city, setCity] = useState('');
    const [selectedCrop, setSelectedCrop] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [mlResult, setMlResult] = useState(null);

    const galleryRef = useRef();
    const cameraRef = useRef();
    const soilImgRef = useRef();

    const unlocked = !!npk;

    const SOILS = [
        { key: 'clay', emoji: '🟤' }, { key: 'sandy', emoji: '🏜️' },
        { key: 'loamy', emoji: '🌱' }, { key: 'black', emoji: '⚫' }, { key: 'red', emoji: '🔴' }
    ];

    const CROP_NAMES = ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Groundnut', 'Millets', 'Pulses', 'Tomato', 'Potato', 'Onion'];
    const CROP_EMOJIS = { 'Rice': '🌾', 'Wheat': '🌿', 'Maize': '🌽', 'Cotton': '🌸', 'Sugarcane': '🎋', 'Groundnut': '🥜', 'Millets': '🌾', 'Pulses': '🫘', 'Tomato': '🍅', 'Potato': '🥔', 'Onion': '🧅' };

    const handleImg = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            setPreview(e.target.result);
            runOCR(e.target.result);
        };
        reader.readAsDataURL(file);
    };

    const runOCR = (src) => {
        setOcrStatus({ type: 'loading', msg: t('ocrProcessing') });
        Tesseract.recognize(src, 'eng', { logger: () => { } })
            .then(({ data: { text } }) => {
                const n = extractVal(text, ['nitrogen', 'n:', 'n =', 'avail.n']);
                const p = extractVal(text, ['phosphorus', 'p:', 'p =', 'avail.p', 'phosph']);
                const k = extractVal(text, ['potassium', 'k:', 'k =', 'avail.k', 'potass']);
                if (n && p && k) { applyNPK(n, p, k); }
                else { setOcrStatus({ type: 'error', msg: t('ocrFailed') }); setShowManual(true); applyNPK(90, 45, 40); }
            })
            .catch(() => { setOcrStatus({ type: 'error', msg: t('ocrFailed') }); setShowManual(true); applyNPK(90, 45, 40); });
    };

    const extractVal = (text, kws) => {
        const lines = text.toLowerCase().split('\n');
        for (const line of lines) for (const kw of kws) if (line.includes(kw)) { const nums = line.match(/\d+(\.\d+)?/g); if (nums) { const v = parseFloat(nums[nums.length - 1]); if (v > 0 && v < 500) return Math.round(v); } }
        return null;
    };

    const applyNPK = (n, p, k) => {
        setNpk({ n, p, k });
        setOcrStatus({ type: 'success', msg: t('ocrSuccess') });
    };

    const applyManualNPK = () => {
        const n = parseInt(manN) || 90, p = parseInt(manP) || 45, k = parseInt(manK) || 40;
        applyNPK(n, p, k);
        setShowManual(false);
    };

    const getRecommendations = async () => {
        if (!city.trim()) { setError(t('errCity')); return; }
        if (!npk) { setError(t('errNPK')); return; }
        setError(''); setLoading(true); setResult(null);
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${WEATHER_KEY}&units=metric`;
            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok || data.cod !== 200) throw new Error(data.message || 'City not found.');
            const temp = parseFloat(data.main.temp);
            const hum = parseInt(data.main.humidity);
            const rain = data.rain ? (data.rain['1h'] || data.rain['3h'] || 0) : 0;
            const condition = data.weather[0].description;
            const cityName = data.name;
            const country = data.sys.country;
            const crops = scoreCrops(npk.n, npk.p, npk.k, soil, temp, hum, rain, t('suitableFor'), t('moderate'), selectedCrop);
            setResult({ temp, hum, rain, condition, cityName, country, crops });

            // Call ML Prediction
            try {
                const mlRes = await fetch('/api/ai-advisory/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        N: npk.n, P: npk.p, K: npk.k,
                        temperature: temp, humidity: hum, rainfall: rain
                    })
                });
                if (mlRes.ok) {
                    const mlData = await mlRes.json();
                    setMlResult(mlData);
                }
            } catch (mlErr) {
                console.error("ML Prediction failed:", mlErr);
            }

        } catch (e) { setError(e.message || 'Failed to fetch weather. Check city name.'); }
        finally { setLoading(false); }
    };

    return (
        <div className="ai-advisory-page">
            <button className="back-btn btn-outline ai-btn" onClick={() => navigate('/dashboard')}>
                <ArrowLeft size={18} /> {t('back')}
            </button>

            <header className="ai-header">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="icon-box"
                    style={{ margin: '0 auto 1rem', width: 64, height: 64 }}
                >
                    <Bot size={40} />
                </motion.div>
                <h1>{t('aiAdvisoryTitle')}</h1>
                <p>{t('aiAdvisorySub')}</p>
            </header>

            <div className="advisory-grid">
                {/* STEP 1 */}
                <motion.div className="step-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <span className="step-badge">{t('step1')}</span>
                    <div className="card-title-group">
                        <div className="icon-box"><TestTube size={24} /></div>
                        <div>
                            <h2>{t('s1Title')}</h2>
                            <p>{t('s1Desc')}</p>
                        </div>
                    </div>

                    <div className="action-row">
                        <button className="ai-btn btn-primary" onClick={() => galleryRef.current.click()}>
                            <Upload size={18} /> {t('uploadGallery')}
                        </button>
                        <button className="ai-btn btn-outline" onClick={() => cameraRef.current.click()}>
                            <Camera size={18} /> {t('openCamera')}
                        </button>
                    </div>

                    <input ref={galleryRef} type="file" accept="image/*" hidden onChange={e => handleImg(e.target.files[0])} />
                    <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={e => handleImg(e.target.files[0])} />

                    {preview && <div className="preview-container"><img src={preview} alt="Soil card" /></div>}

                    {ocrStatus && (
                        <div className={`ocr-status status-${ocrStatus.type}`}>
                            {ocrStatus.type === 'loading' ? <Loader2 size={18} className="spin" /> :
                                ocrStatus.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {ocrStatus.msg}
                        </div>
                    )}

                    {npk && (
                        <div className="npk-display">
                            <div className="npk-item"><span className="npk-val">{npk.n}</span><span className="npk-label">{t('nitrogen')}</span></div>
                            <div className="npk-item"><span className="npk-val">{npk.p}</span><span className="npk-label">{t('phosphorus')}</span></div>
                            <div className="npk-item"><span className="npk-val">{npk.k}</span><span className="npk-label">{t('potassium')}</span></div>
                        </div>
                    )}

                    <div style={{ marginTop: '1rem' }}>
                        <button className="text-link" onClick={() => setShowManual(!showManual)}>
                            {t('manualTitle')}
                        </button>
                    </div>

                    {showManual && (
                        <motion.div className="manual-npk-box" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                            <div className="manual-npk-inputs">
                                <input type="number" className="ai-input" placeholder="N" value={manN} onChange={e => setManN(e.target.value)} />
                                <input type="number" className="ai-input" placeholder="P" value={manP} onChange={e => setManP(e.target.value)} />
                                <input type="number" className="ai-input" placeholder="K" value={manK} onChange={e => setManK(e.target.value)} />
                            </div>
                            <button className="ai-btn btn-primary" onClick={applyManualNPK}>{t('applyNPK')}</button>
                        </motion.div>
                    )}
                </motion.div>

                {/* STEP 2 */}
                <motion.div
                    className={`step-card ${!unlocked ? 'locked-style' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: unlocked ? 1 : 0.6, x: 0 }}
                    style={{ pointerEvents: unlocked ? 'auto' : 'none' }}
                >
                    <span className="step-badge">{t('step2')}</span>
                    <div className="card-title-group">
                        <div className="icon-box"><Mountain size={24} /></div>
                        <div>
                            <h2>{t('s2Title')}</h2>
                            <p>{t('s2Desc')}</p>
                        </div>
                    </div>

                    <div className="soil-grid">
                        {SOILS.map(s => (
                            <div
                                key={s.key}
                                className={`soil-option ${soil === s.key ? 'active' : ''}`}
                                onClick={() => setSoil(s.key)}
                            >
                                <span className="soil-emoji">{s.emoji}</span>
                                <span className="soil-name">{t(s.key)}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* STEP 3 */}
                <motion.div
                    className={`step-card ${!unlocked ? 'locked-style' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: unlocked ? 1 : 0.6, x: 0 }}
                    style={{ pointerEvents: unlocked ? 'auto' : 'none' }}
                >
                    <span className="step-badge">{t('step3')}</span>
                    <div className="card-title-group">
                        <div className="icon-box"><CloudSun size={24} /></div>
                        <div>
                            <h2>{t('s3Title')}</h2>
                            <p>{t('s3Desc')}</p>
                        </div>
                    </div>

                    <div className="form-group">
                        <div style={{ position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: 15, top: 15, color: '#999' }} />
                            <input
                                type="text"
                                className="ai-input"
                                style={{ paddingLeft: 45 }}
                                placeholder={t('cityPlaceholder')}
                                value={city}
                                onChange={e => setCity(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <select className="ai-input" value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}>
                            <option value="">{t('cropOptional')}</option>
                            {CROP_NAMES.map((c, i) => (
                                <option key={c} value={c}>{CROP_EMOJIS[c]} {t('cropNames')[i] || c}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        className="ai-btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={getRecommendations}
                        disabled={loading || !city.trim()}
                    >
                        {loading ? <Loader2 className="spin" /> : null}
                        {loading ? t('fetching') : t('getAdvice')}
                    </button>

                    {error && <div className="ocr-status status-error" style={{ marginTop: '1rem' }}><AlertCircle size={18} /> {error}</div>}
                </motion.div>

                {/* RESULTS */}
                <AnimatePresence>
                    {(loading || result) && (
                        <motion.div
                            className="step-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <Loader2 size={48} className="spin" style={{ color: 'var(--dark-green)', margin: '0 auto 1rem' }} />
                                    <p>{t('fetching')}</p>
                                </div>
                            ) : (
                                <div className="recommendations-section">
                                    <div className="weather-summary">
                                        <div className="weather-stat">
                                            <span className="stat-val">{Math.round(result.temp)}°C</span>
                                            <span className="stat-label">{t('temperature')}</span>
                                        </div>
                                        <div className="weather-stat">
                                            <span className="stat-val">{result.hum}%</span>
                                            <span className="stat-label">{t('humidity')}</span>
                                        </div>
                                        <div className="weather-stat">
                                            <span className="stat-val">{result.rain}mm</span>
                                            <span className="stat-label">{t('rainfall')}</span>
                                        </div>
                                    </div>

                                    <h2 style={{ color: 'var(--dark-green)', marginBottom: '1.5rem', fontSize: '1.5rem' }}>
                                        {t('topCrops')}
                                    </h2>

                                    {mlResult && (
                                        <motion.div
                                            className="crop-card ml-highlight"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            style={{ border: '2px solid var(--dark-green)', background: 'rgba(34, 197, 94, 0.05)' }}
                                        >
                                            <div className="crop-rank"><Bot size={16} /></div>
                                            <div className="crop-info">
                                                <div className="crop-title">
                                                    <span className="crop-emoji">{CROP_EMOJIS[mlResult.recommendation.charAt(0).toUpperCase() + mlResult.recommendation.slice(1)] || '🌱'}</span>
                                                    <span className="crop-name">
                                                        {t('mlRecommendation')}: {t('cropNames')[CROP_NAMES.indexOf(mlResult.recommendation.charAt(0).toUpperCase() + mlResult.recommendation.slice(1))] || mlResult.recommendation}
                                                    </span>
                                                </div>
                                                <p className="crop-reason">
                                                    {t('confidence')}: {(mlResult.confidence * 100).toFixed(1)}%
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}

                                    {result.crops.map((crop, i) => (
                                        <motion.div
                                            key={crop.name}
                                            className="crop-card"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: i * 0.1 }}
                                        >
                                            <div className="crop-rank">{i + 1}</div>
                                            <div className="crop-info">
                                                <div className="crop-title">
                                                    <span className="crop-emoji">{crop.emoji}</span>
                                                    <span className="crop-name">{t('cropNames')[crop.name] || crop.name}</span>
                                                </div>
                                                <p className="crop-reason">
                                                    {Array.isArray(crop.reason) && crop.reason.length > 0
                                                        ? t('suitableFor') + ' ' + crop.reason.map(r => t(r)).join(', ') + '.'
                                                        : t('moderate')}
                                                </p>
                                            </div>
                                            <div className="crop-score">
                                                <span className="score-num">{crop.score}</span>
                                                <span className="score-lbl">{t('score')}</span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <footer style={{ textAlign: 'center', padding: '3rem 0', color: '#777', fontSize: '0.9rem' }}>
                {t('aiFooter')}
            </footer>
        </div>
    );
};

export default AICropAdvisory;
