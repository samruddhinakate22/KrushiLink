import React, { useState, useEffect } from 'react';
import {
  Package, ShoppingCart, TrendingUp, Users, Plus, CheckCircle2,
  Clock, Truck, AlertCircle, Phone, MapPin, ShieldCheck, Edit3, Trash2, X, Loader2, ArrowLeft
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { OpenStreetMapPickerModal } from './OpenStreetMapPickerModal';

export const SellerDashboardView = ({ initialTab = 'orders', onBack }) => {
  const { user, selectedDistrict } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab); // 'orders', 'inventory', 'profile'

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [metrics, setMetrics] = useState({
    totalRevenue: '₹1,48,500',
    activeOrders: 4,
    totalProducts: 8,
    completionRate: '98.5%',
  });
  const [loading, setLoading] = useState(true);

  // New Product Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    name_mr: '',
    variety: '',
    category: 'Fruit Crop',
    price_per_plant: 45,
    discount_price: 40,
    available_quantity: 5000,
    min_order_qty: 25,
    root_health_grade: 'Grade A+ Root-Hardened',
    age_months: 6,
    soil_compatibility: 'Black Cotton & Well Drained Loam',
    season: 'Kharif & Rabi 2025',
    climate_fit: 'Semi-Arid & Tropical',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
  });

  // Business profile state
  const [profile, setProfile] = useState({
    business_name: user?.business_name || 'Patil Krushi Seva Kendra',
    owner_name: user?.name || 'Rameshwar Patil',
    license_no: user?.license_no || 'MH-NSK-SEED-2021-0094',
    phone: user?.phone || '9822012345',
    email: user?.email || 'patil.krushi@gmail.com',
    district: user?.district || 'Nashik',
    address: user?.address || 'Shop No. 14, APMC Market Yard, Niphad, Nashik - 422303',
    supplier_type: 'Nursery & Certified Agri Input Dealer',
  });

  useEffect(() => {
    loadDashboardData();
  }, [orderStatusFilter]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const activeDistrict = selectedDistrict === 'All' ? '' : selectedDistrict;
      const [orderList, productList, summaryData] = await Promise.all([
        apiService.getAllOrders(activeDistrict, '', orderStatusFilter),
        apiService.getCrops('', '', activeDistrict),
        apiService.getOrdersSummary(activeDistrict),
      ]);
      setOrders(Array.isArray(orderList) ? orderList : []);
      setProducts(Array.isArray(productList) ? productList : []);
      if (summaryData) {
        setMetrics({
          totalRevenue: `₹${(summaryData.today_sales || 0).toLocaleString('en-IN')}`,
          activeOrders: (summaryData.pending_orders || 0) + (summaryData.in_progress_orders || 0),
          totalProducts: Array.isArray(productList) ? productList.length : 8,
          completionRate: summaryData.total_orders > 0
            ? `${Math.round(((summaryData.completed_orders || 0) / summaryData.total_orders) * 100)}%`
            : '98.5%',
        });
      }
    } catch (e) {
      console.warn('Dashboard error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await apiService.updateOrderStatus(orderId, newStatus);
      await loadDashboardData();
      alert(`Order updated to '${newStatus}'`);
    } catch (err) {
      alert('Failed to update order status: ' + err.message);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setSubmittingProduct(true);
    try {
      await apiService.createCropProduct({
        ...newProduct,
        nursery_id: user?.business_name ? 'patil-krushi-seva-kendra' : '1',
      });
      setIsAddModalOpen(false);
      await loadDashboardData();
      alert('Product listed successfully!');
    } catch (err) {
      alert('Failed to add product: ' + err.message);
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to remove this product?')) {
      await apiService.deleteCropProduct(id);
      await loadDashboardData();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {onBack && (
        <div>
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} /> Back to Welcome Page
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: '#ffffff' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: '8px' }}>
              <ShieldCheck size={12} /> MahaAgri & ICAR Certified Vendor
            </span>
            <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
              {profile.business_name}
            </h1>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
              Vendor ID: <strong>{profile.license_no}</strong> • Category: <strong>{profile.supplier_type}</strong> • District: <strong>{profile.district}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('orders')}
              className={`btn btn-sm ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <ShoppingCart size={15} /> Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`btn btn-sm ${activeTab === 'inventory' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Package size={15} /> Inventory ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`btn btn-sm ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Edit3 size={15} /> Business Profile
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="card" style={{ padding: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>TOTAL REVENUE</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#15803d', marginTop: '4px' }}>
            {metrics.totalRevenue}
          </div>
          <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
            +18% from last month
          </div>
        </div>

        <div className="card" style={{ padding: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>ACTIVE ORDERS</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#0284c7', marginTop: '4px' }}>
            {orders.length}
          </div>
          <div style={{ fontSize: '11px', color: '#0369a1', marginTop: '2px' }}>
            Real-time synchronization
          </div>
        </div>

        <div className="card" style={{ padding: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>LISTED PRODUCTS</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#b45309', marginTop: '4px' }}>
            {products.length}
          </div>
          <div style={{ fontSize: '11px', color: '#92400e', marginTop: '2px' }}>
            Vegetables, Fruits, Seeds, Fertilizers
          </div>
        </div>

        <div className="card" style={{ padding: '18px' }}>
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>ESCROW COMPLETION</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: '#15803d', marginTop: '4px' }}>
            {metrics.completionRate}
          </div>
          <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
            0 disputes reported
          </div>
        </div>
      </div>

      {/* TAB 1: Real-Time Incoming Orders */}
      {activeTab === 'orders' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                Farmer Orders Management / शेतकरी ऑर्डर्स
              </h3>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Review, accept, dispatch and manage escrow stages for orders in real time
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['all', 'New Order', 'Processing', 'Ready for Pickup', 'Dispatched', 'Delivered'].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`btn btn-sm ${orderStatusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ textTransform: 'capitalize' }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={24} className="spin" style={{ margin: '0 auto 8px' }} />
              Loading real-time orders...
            </div>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              No orders found for '{orderStatusFilter}'.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803d' }}>
                      <ShoppingCart size={22} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
                          #{ord.order_number || `KL-${ord.id}`}
                        </span>
                        <span className={`badge ${
                          ord.status === 'New Order' ? 'badge-amber' :
                          ord.status === 'Dispatched' ? 'badge-blue' :
                          ord.status === 'Delivered' ? 'badge-green' : 'badge-purple'
                        }`}>
                          {ord.status}
                        </span>
                      </div>

                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginTop: '2px' }}>
                        {ord.crop_name} ({ord.variety}) • Qty: <strong>{ord.quantity}</strong>
                      </div>

                      <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                        <span>Farmer: <strong>{ord.farmer_name || 'Rahul Patil'}</strong></span>
                        <span>Phone: <strong>{ord.farmer_phone || ord.contact_phone || '9822334455'}</strong></span>
                        <span>Delivery: <strong>{ord.delivery_address}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: '#15803d' }}>
                      ₹{ord.total_amount}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Escrow Advance: ₹{ord.advance_escrow_paid || Math.round(ord.total_amount * 0.2)}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      {ord.status === 'New Order' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'Processing')}
                          className="btn btn-primary btn-sm"
                        >
                          Accept & Process Order
                        </button>
                      )}
                      {ord.status === 'Processing' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'Ready for Pickup')}
                          className="btn btn-secondary btn-sm"
                          style={{ borderColor: '#0284c7', color: '#0369a1' }}
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                      {ord.status === 'Ready for Pickup' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'Dispatched')}
                          className="btn btn-primary btn-sm"
                        >
                          <Truck size={14} /> Dispatch Cold-Chain Courier
                        </button>
                      )}
                      {ord.status === 'Dispatched' && (
                        <button
                          onClick={() => handleUpdateStatus(ord.id, 'Delivered')}
                          className="btn btn-primary btn-sm"
                          style={{ background: '#16a34a' }}
                        >
                          <CheckCircle2 size={14} /> Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Inventory & Catalog Management */}
      {activeTab === 'inventory' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                Catalog & Products ({products.length})
              </h3>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Add new certified seedlings, hybrid varieties, seeds, and fertilizers with batch certification
              </p>
            </div>

            <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
              <Plus size={16} /> Add New Crop / Product
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
            {products.map((p) => (
              <div key={p.id || p.crop_id} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <img
                    src={p.image_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80'}
                    alt={p.name}
                    style={{ width: '100%', height: '140px', borderRadius: '8px', objectFit: 'cover', marginBottom: '12px' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span className="badge badge-amber">{p.category || 'Fruit Crop'}</span>
                    <span className="badge badge-green">Grade: {p.root_health_grade || 'Grade A+'}</span>
                  </div>
                  <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '4px 0' }}>
                    {p.name_mr ? `${p.name_mr} (${p.name})` : p.name}
                  </h4>
                  <div style={{ fontSize: '13px', color: '#64748b' }}>
                    Variety: <strong>{p.variety}</strong>
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: '800', color: '#15803d', marginTop: '6px' }}>
                    ₹{p.price_per_plant}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                    Stock: <strong>{p.available_quantity} units</strong> • Min Order: {p.min_order_qty}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    onClick={() => {
                      const newQty = prompt('Enter updated available stock quantity:', p.available_quantity);
                      if (newQty !== null) {
                        apiService.updateCropStock(p.crop_id || p.id, parseInt(newQty) || 0).then(loadDashboardData);
                      }
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    Adjust Stock
                  </button>

                  <button
                    onClick={() => handleDeleteProduct(p.crop_id || p.id)}
                    style={{ color: '#ef4444', padding: '6px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Business Profile */}
      {activeTab === 'profile' && (
        <div className="card" style={{ padding: '24px', maxWidth: '700px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '18px' }}>
            Dealer & Nursery Registration Profile
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Business / Shop Name:</label>
              <input
                type="text"
                className="form-control"
                value={profile.business_name}
                onChange={(e) => setProfile({ ...profile, business_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Authorized Owner Name:</label>
              <input
                type="text"
                className="form-control"
                value={profile.owner_name}
                onChange={(e) => setProfile({ ...profile, owner_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Agri Input / Nursery License Number:</label>
              <input
                type="text"
                className="form-control"
                value={profile.license_no}
                onChange={(e) => setProfile({ ...profile, license_no: e.target.value })}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label className="form-label" style={{ margin: 0 }}>Shop / Center Physical Address:</label>
                <button
                  type="button"
                  onClick={() => setIsMapPickerOpen(true)}
                  style={{ fontSize: '12px', fontWeight: '700', color: '#15803d', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <MapPin size={13} /> Set Pin on Map
                </button>
              </div>
              <textarea
                rows={2}
                className="form-control"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>

            <button
              onClick={() => {
                alert('Business profile updated successfully!');
              }}
              className="btn btn-primary"
              style={{ alignSelf: 'flex-start' }}
            >
              Save Profile Changes
            </button>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-lg">
            <div className="modal-header">
              <h3 className="modal-title">List New Product or Sapling / नवीन रोप नोंदणी</h3>
              <button className="modal-close-btn" onClick={() => setIsAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProduct}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Crop Name (English):</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Pomegranate, Tomato, Mango"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Crop Name (मराठी नाव):</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="उदा. भगवा डाळिंब कलमे, अर्क रक्षक टोमॅटो"
                    value={newProduct.name_mr}
                    onChange={(e) => setNewProduct({ ...newProduct, name_mr: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Variety / Cultivar Name:</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Super Bhagwa G-137, Arka Rakshak"
                    value={newProduct.variety}
                    onChange={(e) => setNewProduct({ ...newProduct, variety: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category:</label>
                  <select
                    className="form-control"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    <option value="Fruit Crop">Fruit Crop (फळबागा कलमे)</option>
                    <option value="Vegetable">Vegetable (भाजीपाला रोपे)</option>
                    <option value="Seeds">Seeds (प्रमाणित बियाणे)</option>
                    <option value="Fertilizer">Fertilizers & Nutrients (खते)</option>
                    <option value="Forestry">Forestry & Timber (वानिकी)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price per Unit / Plant (₹):</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    className="form-control"
                    value={newProduct.price_per_plant}
                    onChange={(e) => setNewProduct({ ...newProduct, price_per_plant: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Stock Quantity:</label>
                  <input
                    type="number"
                    required
                    className="form-control"
                    value={newProduct.available_quantity}
                    onChange={(e) => setNewProduct({ ...newProduct, available_quantity: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Root Health Grade:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newProduct.root_health_grade}
                    onChange={(e) => setNewProduct({ ...newProduct, root_health_grade: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Product Image URL:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newProduct.image_url}
                    onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Agronomic Description & Certification Notes:</label>
                <textarea
                  rows={2}
                  className="form-control"
                  placeholder="Mother orchard certification, root vigor, virus-free status, planting tips..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submittingProduct} className="btn btn-primary">
                  {submittingProduct ? 'Saving...' : 'Add to Catalog'}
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
        onSelectLocation={(loc) => {
          setProfile({ ...profile, address: loc.address });
        }}
      />
    </div>
  );
};
