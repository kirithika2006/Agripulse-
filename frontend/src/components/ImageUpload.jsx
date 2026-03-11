import React, { useState, useRef } from 'react';
import { Upload, X, Leaf, ScanSearch } from 'lucide-react';

const ImageUpload = ({ onScan, t }) => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) processFile(file);
    };

    const processFile = (file) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file.');
            return;
        }
        setImage(file);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const clearImage = () => {
        setImage(null);
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = () => {
        if (image) onScan(image);
    };

    return (
        <div className='pd-upload-container pd-card'>
            <h2 className='pd-upload-title'><Leaf className='pd-icon-inline' style={{ color: '#4CAF50' }} /> {t('pdScannerTitle')}</h2>
            <p className='pd-subtitle'>{t('pdScannerSubtitle')}</p>

            {!preview ? (
                <div
                    className={'pd-drop-zone ' + (isDragging ? 'dragging' : '')}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                >
                    <input
                        type='file'
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept='image/*'
                        hidden
                    />
                    <div className='pd-upload-icon-wrapper'>
                        <Upload size={48} color='#4CAF50' />
                    </div>
                    <p>{t('pdDropZone')}</p>
                    <span className='pd-hint'>{t('pdHint')}</span>
                </div>
            ) : (
                <div className='pd-preview-zone'>
                    <img src={preview} alt='Preview' className='pd-image-preview' />
                    <button className='pd-remove-btn' onClick={clearImage}>
                        <X size={20} />
                    </button>
                </div>
            )}

            <button
                className='pd-btn-primary pd-scan-btn'
                disabled={!image}
                onClick={handleSubmit}
            >
                <ScanSearch size={20} style={{ marginRight: '8px' }} />
                {t('pdScanBtn')}
            </button>
        </div>
    );
};

export default ImageUpload;
