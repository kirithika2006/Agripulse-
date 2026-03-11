import React from 'react';
import { Droplet, TrendingUp, TrendingDown } from 'lucide-react';

const CropCard = ({ crop, isSelected, onSelect, t }) => {
    const priceDiff = crop.cityPrice - crop.villagePrice;
    const isCityHigher = priceDiff > 0;

    return (
        <div
            className={`mt-crop-card ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(crop)}
        >
            <div className="mt-crop-image-container">
                <img src={crop.image} alt={crop.name} className="mt-crop-image" />
                <div className="mt-crop-overlay">
                    <span className="mt-crop-name">{(t('pdPests') && t('pdPests')[crop.name]) || crop.name}</span>
                </div>
            </div>

            <div className="mt-crop-details">
                <div className="mt-water-req">
                    <Droplet size={14} className="mt-icon-blue" />
                    <span>{t('waterReq')}: {crop.waterRequirement}</span>
                </div>

                <div className="mt-price-tags">
                    <div className="mt-price-tag city">
                        <span className="label">{t('cityMarket')}</span>
                        <span className="value">₹{crop.cityPrice}</span>
                    </div>
                    <div className="mt-price-tag village">
                        <span className="label">{t('villageMarket')}</span>
                        <span className="value">₹{crop.villagePrice}</span>
                    </div>
                </div>

                {isCityHigher && (
                    <div className="mt-profit-badge">
                        <TrendingUp size={14} />
                        <span>₹{priceDiff} {t('cityHigher')}</span>
                    </div>
                )}

                <button className="mt-select-btn">
                    {isSelected ? t('selected') : t('select')}
                </button>
            </div>
        </div>
    );
};

export default CropCard;
