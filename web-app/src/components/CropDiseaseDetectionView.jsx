import React, { useState } from 'react';
import {
  ScanLine, UploadCloud, Camera, AlertCircle, ShieldCheck, CheckCircle2,
  ArrowLeft, Info, HelpCircle, Sprout, ArrowRight, Sparkles, RefreshCw, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const CropDiseaseDetectionView = ({ onBack }) => {
  const { t } = useAuth();

  const [selectedCrop, setSelectedCrop] = useState('Pomegranate');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [diagnosticNotice, setDiagnosticNotice] = useState(null);

  const supportedCrops = [
    { id: 'Pomegranate', labelKey: 'ff_cropPomegranate', diseasesKey: 'ff_diseasePomegranate' },
    { id: 'Tomato', labelKey: 'ff_cropTomato', diseasesKey: 'ff_diseaseTomato' },
    { id: 'Grapes', labelKey: 'ff_cropGrapes', diseasesKey: 'ff_diseaseGrapes' },
    { id: 'Cotton', labelKey: 'ff_cropCotton', diseasesKey: 'ff_diseaseCotton' },
    { id: 'Guava', labelKey: 'ff_cropGuava', diseasesKey: 'ff_diseaseGuava' },
    { id: 'Mango', labelKey: 'ff_cropMango', diseasesKey: 'ff_diseaseMango' },
  ];

  const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setDiagnosticNotice(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setDiagnosticNotice(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunDiagnosis = (e) => {
    e.preventDefault();
    if (!imagePreview) {
      alert(t('ff_selectLeafPhotoAlert'));
      return;
    }

    setIsSubmitting(true);
    // Explicitly do NOT fabricate fake predictions per system instructions.
    // Display truthful, authenticated AI pipeline integration notice.
    setTimeout(() => {
      setIsSubmitting(false);
      setDiagnosticNotice({
        status: 'awaiting_integration',
        messageKey: 'ff_aiIntegrationMsg',
      });
    }, 600);
  };

  const resetImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setDiagnosticNotice(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '1100px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
      {/* Top Back & Header Bar */}
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}
          >
            <ArrowLeft size={16} /> {t('backToWelcome')}
          </button>
        )}

        <div className="card" style={{ padding: '26px', background: 'linear-gradient(135deg, #78350f, #92400e)', color: '#ffffff', borderRadius: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '14px', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px' }}>
                <ScanLine size={14} />
                <span>{t('ff_aiDiagnosticBadge')}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-0.4px' }}>
                {t('feature3Title')}
              </h1>
              <p style={{ fontSize: '14px', color: '#fef3c7', margin: 0, maxWidth: '680px', lineHeight: '1.5' }}>
                {t('feature3Desc')}
              </p>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.22)', padding: '12px 18px', borderRadius: '14px', textAlign: 'center', minWidth: '150px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#fde68a' }}>
                {t('ff_integrationStatusUpper')}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '800', color: '#ffffff', marginTop: '4px' }}>
                {t('ff_aiModelRoutePrepared')}
              </div>
              <div style={{ fontSize: '11px', color: '#fef3c7', marginTop: '2px' }}>
                {t('ff_zeroFakePredictions')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '22px' }}>
        {/* Left Column: Upload and Form */}
        <div className="card" style={{ padding: '24px', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Camera size={20} color="#d97706" />
            <span>{t('ff_uploadCropPhoto')}</span>
          </h2>

          {/* Crop Selector */}
          <div className="form-group">
            <label className="form-label" style={{ fontWeight: '700', fontSize: '13px' }}>
              {t('ff_selectCropCategory')}
            </label>
            <select
              className="form-control"
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              style={{ fontSize: '13.5px', padding: '10px 14px', borderRadius: '10px' }}
            >
              {supportedCrops.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.labelKey)}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Area */}
          {!imagePreview ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '16px',
                padding: '36px 20px',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onClick={() => document.getElementById('crop-file-input').click()}
            >
              <UploadCloud size={44} color="#d97706" style={{ margin: '0 auto 12px auto' }} />
              <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>
                {t('ff_uploadLeafDragDrop')}
              </div>
              <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                {t('ff_uploadLeafFormatHint')}
              </div>
              <input
                id="crop-file-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', maxHeight: '280px', backgroundColor: '#0f172a' }}>
                <img
                  src={imagePreview}
                  alt="Crop preview"
                  style={{ width: '100%', height: '100%', maxHeight: '280px', objectFit: 'contain' }}
                />
                <button
                  onClick={resetImage}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title={t('ff_removeImageTitle')}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ fontSize: '12.5px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{t('ff_fileLabel')} <strong>{imageFile?.name || 'leaf_photo.jpg'}</strong></span>
                <span>{t('ff_selectedLabel')} <strong>{t((supportedCrops.find((c) => c.id === selectedCrop) || supportedCrops[0]).labelKey)}</strong></span>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            onClick={handleRunDiagnosis}
            disabled={!imagePreview || isSubmitting}
            className="btn btn-primary"
            style={{
              padding: '14px 20px',
              fontSize: '14.5px',
              fontWeight: '800',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              backgroundColor: '#d97706',
              borderColor: '#d97706',
              opacity: !imagePreview ? 0.6 : 1,
              cursor: !imagePreview ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting ? (
              <>
                <RefreshCw size={18} className="spin" />
                <span>{t('ff_processingImage')}</span>
              </>
            ) : (
              <>
                <ScanLine size={18} />
                <span>{t('feature3Action')}</span>
              </>
            )}
          </button>

          {/* Diagnostic Integration Notice */}
          {diagnosticNotice && (
            <div
              style={{
                backgroundColor: '#fffbeb',
                border: '1.5px solid #fde68a',
                borderRadius: '14px',
                padding: '16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <Info size={20} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#92400e', margin: '0 0 4px 0' }}>
                  {t('ff_aiPipelineNoticeTitle')}
                </h4>
                <p style={{ fontSize: '13px', color: '#78350f', margin: 0, lineHeight: '1.5' }}>
                  {t(diagnosticNotice.messageKey)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Photography Guidelines & Reference Library */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Photography Guidelines Card */}
          <div className="card" style={{ padding: '24px', borderRadius: '18px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HelpCircle size={18} color="#059669" />
              <span>{t('ff_leafGuidelinesTitle')}</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { title: t('ff_guide1Title'), desc: t('ff_guide1Desc') },
                { title: t('ff_guide2Title'), desc: t('ff_guide2Desc') },
                { title: t('ff_guide3Title'), desc: t('ff_guide3Desc') },
                { title: t('ff_guide4Title'), desc: t('ff_guide4Desc') },
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#1e293b' }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', lineHeight: '1.4', marginTop: '2px' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Supported Diseases Library */}
          <div className="card" style={{ padding: '24px', borderRadius: '18px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sprout size={18} color="#059669" />
              <span>{t('ff_pathogenLibraryTitle')}</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {supportedCrops.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    backgroundColor: selectedCrop === c.id ? '#ecfdf5' : '#f8fafc',
                    border: selectedCrop === c.id ? '1px solid #a7f3d0' : '1px solid #f1f5f9',
                  }}
                >
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>
                    {t(c.labelKey)}
                  </span>
                  <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                    {t(c.diseasesKey)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', fontSize: '12px', color: '#64748b' }}>
              {t('ff_pathogenLibraryNote')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
