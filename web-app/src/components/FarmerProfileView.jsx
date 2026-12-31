import React, { useState, useEffect } from 'react';
import {
  User, MapPin, Plus, Trash2, Edit3, Bell, ShieldCheck,
  CheckCircle2, Phone, Mail, Award, Mountain, Sprout, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/apiService';
import { OpenStreetMapPickerModal } from './OpenStreetMapPickerModal';

export const FarmerProfileView = ({ onLogout }) => {
  const { user, savedLocations, refreshLocations, notifications, t, tRole, tLocation, tError, formatDate, formatNumber, logout, syncUserData } = useAuth();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit form state
  const [name, setName] = useState(user?.name || 'Rahul Patil');
  const [phone, setPhone] = useState(user?.phone || '9822334455');
  const [district, setDistrict] = useState(user?.district || 'Nashik');
  const [villageTaluka, setVillageTaluka] = useState(user?.village_taluka || 'Niphad');
  const [farmSize, setFarmSize] = useState(user?.farm_size_acres || 4.5);
  const [primaryCrops, setPrimaryCrops] = useState(user?.primary_crops || 'Cotton, Onion, Grapes, Pomegranate');

  const [newLocTitle, setNewLocTitle] = useState('');

  useEffect(() => {
    refreshLocations();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updated = {
        name,
        phone,
        district,
        village_taluka: villageTaluka,
        farm_size_acres: parseFloat(farmSize) || 0,
        primary_crops: primaryCrops,
      };
      if (user?.id) {
        await apiService.updateProfile(user.id, updated);
        syncUserData({ ...user, ...updated });
      }
      setIsEditModalOpen(false);
      alert(t('fc_profileUpdatedSuccess'));
    } catch (err) {
      alert(t('fc_profileUpdateError', { error: tError(err) }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMapLocation = async (loc) => {
    try {
      await apiService.addSavedLocation({
        user_id: user?.id || 1,
        title: newLocTitle || t('fc_myFarmPlot'),
        address: loc.address,
        district: district,
        state: 'Maharashtra',
      });
      await refreshLocations();
      alert(t('fc_locationSavedSuccess'));
    } catch (err) {
      alert(t('fc_locationSaveError', { error: tError(err) }));
    }
  };

  const handleDeleteLocation = async (id) => {
    if (window.confirm(t('fc_confirmRemoveLocation'))) {
      await apiService.deleteSavedLocation(id);
      await refreshLocations();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Profile Card */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'linear-gradient(135deg, #15803d, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '28px', fontWeight: '800' }}>
              {user?.name ? user.name[0] : 'R'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>
                  {user?.name || 'Rahul Patil'}
                </h2>
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> {t('fc_aadhaarDbtVerified')}
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                {t('fc_roleLabel')}: <strong>{tRole(user?.role || 'farmer')}</strong> • {t('district')}: <strong>{tLocation(user?.district || 'Nashik')}</strong> • {t('fc_talukaShort')}: <strong>{tLocation(user?.village_taluka || 'Niphad')}</strong>
              </p>
              <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '14px', marginTop: '6px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Phone size={13} color="#15803d" /> {user?.phone || '9822334455'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Mail size={13} color="#15803d" /> {user?.email || 'rahul@farmer.in'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setIsEditModalOpen(true)} className="btn btn-secondary btn-sm">
              <Edit3 size={15} /> {t('fc_editProfile')}
            </button>
            <button onClick={onLogout || logout} className="btn btn-secondary btn-sm" style={{ color: '#ef4444' }}>
              {t('logout')}
            </button>
          </div>
        </div>

        {/* Farmer Land & Crop Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '20px', paddingTop: '18px', borderTop: '1px solid #f1f5f9' }}>
          <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mountain size={14} color="#15803d" /> {t('fc_totalLandHolding')}
            </div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>
              {formatNumber(user?.farm_size_acres || 4.5)} {t('fc_acresUnit')}
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sprout size={14} color="#15803d" /> {t('fc_primaryCropsCultivated')}
            </div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>
              {user?.primary_crops || 'Cotton, Onion, Grapes, Pomegranate'}
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px' }}>
            <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Award size={14} color="#b45309" /> {t('fc_subsidyEligibility')}
            </div>
            <div style={{ fontSize: '16px', fontWeight: '800', color: '#15803d', marginTop: '2px' }}>
              {t('fc_activeMahaDbtLinked')}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Farm Locations & GPS section */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={20} color="#15803d" /> {t('fc_savedFarmLocations')}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              {t('fc_savedFarmLocationsDesc')}
            </p>
          </div>

          <button onClick={() => setIsMapPickerOpen(true)} className="btn btn-primary btn-sm">
            <Plus size={15} /> {t('fc_addFarmLocationOsm')}
          </button>
        </div>

        {savedLocations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
            {t('fc_noSavedLocations')}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
            {savedLocations.map((loc) => (
              <div
                key={loc.id}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <span className="badge badge-green" style={{ fontSize: '10px', marginBottom: '4px' }}>
                    {loc.is_default ? t('fc_defaultFarmPlotBadge') : t('fc_farmPlotBadge')}
                  </span>
                  <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>
                    {loc.title}
                  </h4>
                  <p style={{ fontSize: '13px', color: '#475569', marginTop: '4px', lineHeight: '1.4' }}>
                    {loc.address}
                  </p>
                </div>

                <button
                  onClick={() => handleDeleteLocation(loc.id)}
                  style={{ color: '#ef4444', padding: '4px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={20} color="#0284c7" /> {t('fc_notificationsAlerts')} ({formatNumber(notifications.length)})
        </h3>

        {notifications.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#64748b' }}>{t('fc_noNewNotifications')}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((n) => (
              <div key={n.id} style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', borderLeft: '4px solid #15803d', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h5 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{n.title}</h5>
                  <p style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{n.message}</p>
                </div>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {formatDate(n.created_at || Date.now())}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title">{t('fc_editFarmerProfile')}</h3>
              <button className="modal-close-btn" onClick={() => setIsEditModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label className="form-label">{t('fullNameLabel')}:</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('mobileNumberLabel')}:</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">{t('district')}:</label>
                  <select
                    className="form-control"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                  >
                    <option value="Nashik">{tLocation('Nashik')}</option>
                    <option value="Pune">{tLocation('Pune')}</option>
                    <option value="Solapur">{tLocation('Solapur')}</option>
                    <option value="Kolhapur">{tLocation('Kolhapur')}</option>
                    <option value="Ratnagiri">{tLocation('Ratnagiri')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('fc_talukaShort')}:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={villageTaluka}
                    onChange={(e) => setVillageTaluka(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t('fc_totalLandHoldingInput')}</label>
                <input
                  type="number"
                  step="0.5"
                  className="form-control"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('fc_primaryCropsLabel')}:</label>
                <input
                  type="text"
                  className="form-control"
                  value={primaryCrops}
                  onChange={(e) => setPrimaryCrops(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-secondary">
                  {t('cancel')}
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? t('saving') : t('fc_saveProfile')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Map Picker Modal */}
      <OpenStreetMapPickerModal
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        onSelectLocation={handleSaveMapLocation}
      />
    </div>
  );
};
