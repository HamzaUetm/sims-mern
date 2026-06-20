import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, TrendingUp, Plus, Trash2,
  AlertTriangle, X, Search, Edit2, Check, DollarSign,
  ShoppingCart, Activity, Bell
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement, LineElement, PointElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './index.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

const API = 'http://localhost:5000/api/products';

// Toast Notification Component
function Toast({ toasts, removeToast }) {
  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }}
            style={{ padding: '1rem 1.5rem', borderRadius: '1rem', background: t.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', border: `1px solid ${t.type === 'success' ? '#10b981' : '#ef4444'}`, color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '280px' }}>
            {t.type === 'success' ? <Check size={18} color="#10b981" /> : <X size={18} color="#ef4444" />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState([]);
  const [formData, setFormData] = useState({ name: '', category: '', price: '', quantity: '', minStockLevel: '' });

  useEffect(() => { fetchProducts(); }, []);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(API);
      setProducts(res.data);
    } catch { addToast('Failed to fetch products', 'error'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.patch(`${API}/${editingProduct._id}`, formData);
        addToast('Asset updated successfully!');
      } else {
        await axios.post(API, formData);
        addToast('Asset registered successfully!');
      }
      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ name: '', category: '', price: '', quantity: '', minStockLevel: '' });
      fetchProducts();
    } catch (err) {
      addToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setFormData({ name: product.name, category: product.category, price: product.price, quantity: product.quantity, minStockLevel: product.minStockLevel });
    setIsModalOpen(true);
  };

  const deleteProduct = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      addToast('Asset removed from registry');
      fetchProducts();
    } catch { addToast('Failed to delete product', 'error'); }
  };

  const lowStock = products.filter(p => p.quantity <= p.minStockLevel);
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Chart Data
  const barData = {
    labels: products.slice(0, 7).map(p => p.name.length > 8 ? p.name.slice(0, 8) + '…' : p.name),
    datasets: [{ label: 'Qty', data: products.slice(0, 7).map(p => p.quantity), backgroundColor: 'rgba(99,102,241,0.7)', borderColor: '#6366f1', borderWidth: 1, borderRadius: 8 }]
  };

  const categories = [...new Set(products.map(p => p.category))];
  const doughnutData = {
    labels: categories,
    datasets: [{ data: categories.map(c => products.filter(p => p.category === c).length), backgroundColor: ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#a855f7'], borderWidth: 0 }]
  };

  const lineData = {
    labels: products.slice(0, 7).map(p => p.name.length > 8 ? p.name.slice(0, 8) + '…' : p.name),
    datasets: [{ label: 'Stock Value ($)', data: products.slice(0, 7).map(p => p.price * p.quantity), borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#0ea5e9' }]
  };

  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0f172a', padding: 12, cornerRadius: 8 } }, scales: { y: { display: false }, x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } } } };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'inventory', label: 'Inventory', icon: <Package size={20} /> },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp size={20} /> },
  ];

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.75rem', display: 'flex' }}>
            <ShoppingCart size={22} color="white" />
          </div>
          <span>SIMS PRO</span>
        </div>
        <div className="nav-links">
          {navItems.map(item => (
            <div key={item.id} className={`nav-item ${activeView === item.id ? 'active' : ''}`} onClick={() => setActiveView(item.id)}>
              {item.icon} {item.label}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto' }}>
          {lowStock.length > 0 && (
            <div style={{ padding: '1rem', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24', fontSize: '0.8rem', fontWeight: 700 }}>
                <Bell size={16} /> {lowStock.length} Low Stock Alert{lowStock.length > 1 ? 's' : ''}
              </div>
            </div>
          )}
          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></div>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>System Live</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <AnimatePresence mode="wait">

          {/* ── DASHBOARD VIEW ── */}
          {activeView === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <header className="header">
                <div className="title-group"><h1>Command Center</h1><p>Real-time analytics &amp; asset overview</p></div>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn btn-primary" onClick={() => { setEditingProduct(null); setFormData({ name: '', category: '', price: '', quantity: '', minStockLevel: '' }); setIsModalOpen(true); }}>
                  <Plus size={18} /> Register Asset
                </motion.button>
              </header>

              <div className="stats-grid">
                {[
                  { label: 'Total Assets', value: products.length, color: 'var(--primary)', icon: <Package size={20} />, detail: 'Active tracked items' },
                  { label: 'Portfolio Value', value: `$${totalValue.toLocaleString()}`, color: 'var(--success)', icon: <DollarSign size={20} />, detail: 'Total inventory worth' },
                  { label: 'Critical Alerts', value: lowStock.length, color: 'var(--warning)', icon: <AlertTriangle size={20} />, detail: 'Require restock now' },
                  { label: 'Categories', value: categories.length, color: 'var(--secondary)', icon: <Activity size={20} />, detail: 'Asset groups tracked' },
                ].map((stat, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <span className="stat-label">{stat.label}</span>
                      <span style={{ color: stat.color, background: `rgba(${stat.color === 'var(--primary)' ? '99,102,241' : stat.color === 'var(--success)' ? '16,185,129' : stat.color === 'var(--warning)' ? '245,158,11' : '14,165,233'},0.1)`, padding: '0.5rem', borderRadius: '0.5rem' }}>{stat.icon}</span>
                    </div>
                    <span className="stat-value" style={{ color: stat.color }}>{stat.value}</span>
                    <div className="stat-footer"><TrendingUp size={14} color={stat.color} /><span style={{ color: 'var(--text-secondary)' }}>{stat.detail}</span></div>
                  </motion.div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Stock Quantity Distribution</h3>
                  <div style={{ height: '220px' }}><Bar data={barData} options={chartOpts} /></div>
                </div>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Category Breakdown</h3>
                  {categories.length > 0 ? <div style={{ height: '220px' }}><Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 } } } }} /></div>
                    : <p style={{ color: 'var(--text-secondary)', textAlign: 'center', paddingTop: '3rem' }}>No data yet</p>}
                </div>
              </div>

              {lowStock.length > 0 && (
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}><AlertTriangle size={18} color="var(--warning)" /> Critical Stock Alerts</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px,1fr))', gap: '1rem' }}>
                    {lowStock.map(p => (
                      <div key={p._id} style={{ padding: '1rem', background: 'rgba(245,158,11,0.06)', borderRadius: '1rem', borderLeft: '3px solid var(--warning)' }}>
                        <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{p.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.quantity} / {p.minStockLevel} min units</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ── INVENTORY VIEW ── */}
          {activeView === 'inventory' && (
            <motion.div key="inventory" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <header className="header">
                <div className="title-group"><h1>Inventory Registry</h1><p>Manage, edit and track all assets</p></div>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn btn-primary" onClick={() => { setEditingProduct(null); setFormData({ name: '', category: '', price: '', quantity: '', minStockLevel: '' }); setIsModalOpen(true); }}>
                  <Plus size={18} /> Add Asset
                </motion.button>
              </header>

              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{filtered.length} assets found</div>
                  <div className="search-box">
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input placeholder="Search assets..." onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                </div>
                <table className="inventory-table">
                  <thead>
                    <tr><th>Asset Name</th><th>Category</th><th>Stock</th><th>Min Level</th><th>Unit Price</th><th>Total Value</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {filtered.map(p => (
                        <motion.tr layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} key={p._id}>
                          <td style={{ fontWeight: 600 }}>{p.name}</td>
                          <td><span style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8', padding: '0.2rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem' }}>{p.category}</span></td>
                          <td style={{ fontWeight: 700 }}>{p.quantity}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{p.minStockLevel}</td>
                          <td>${p.price}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 700 }}>${(p.price * p.quantity).toLocaleString()}</td>
                          <td><span className={`badge ${p.quantity <= p.minStockLevel ? 'warning' : 'success'}`}>{p.quantity <= p.minStockLevel ? 'Low Stock' : 'Optimal'}</span></td>
                          <td style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="icon-btn" style={{ color: 'var(--primary)' }} onClick={() => openEdit(p)}><Edit2 size={16} /></button>
                            <button className="icon-btn" onClick={() => deleteProduct(p._id)}><Trash2 size={16} /></button>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
                {filtered.length === 0 && <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>No assets found. Add your first asset!</div>}
              </div>
            </motion.div>
          )}

          {/* ── ANALYTICS VIEW ── */}
          {activeView === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <header className="header">
                <div className="title-group"><h1>Analytics Suite</h1><p>Deep insights into your inventory performance</p></div>
              </header>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Stock Value by Asset</h3>
                  <div style={{ height: '260px' }}><Line data={lineData} options={{ ...chartOpts, scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }, x: { grid: { display: false }, ticks: { color: '#94a3b8' } } } }} /></div>
                </div>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Units in Stock</h3>
                  <div style={{ height: '260px' }}><Bar data={barData} options={chartOpts} /></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Category Share</h3>
                  {categories.length > 0
                    ? <div style={{ height: '240px' }}><Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 12, font: { size: 11 } } } } }} /></div>
                    : <p style={{ color: 'var(--text-secondary)' }}>No data</p>}
                </div>
                <div className="glass-card">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Performance Summary</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {[
                      { label: 'Highest Value Asset', value: products.length ? products.reduce((a, b) => (a.price * a.quantity) > (b.price * b.quantity) ? a : b).name : '—', color: 'var(--success)' },
                      { label: 'Most Stock', value: products.length ? products.reduce((a, b) => a.quantity > b.quantity ? a : b).name : '—', color: 'var(--primary)' },
                      { label: 'Average Price', value: products.length ? `$${(products.reduce((s, p) => s + p.price, 0) / products.length).toFixed(2)}` : '—', color: 'var(--secondary)' },
                      { label: 'Total SKUs', value: products.length, color: 'var(--warning)' },
                    ].map((s, i) => (
                      <div key={i} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem' }}>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>{s.label}</div>
                        <div style={{ color: s.color, fontWeight: 700, fontSize: '1.1rem' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="modal-overlay">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="modal-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{editingProduct ? 'Edit Asset' : 'Register New Asset'}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{editingProduct ? 'Update asset details below' : 'Add a new item to your inventory'}</p>
                </div>
                <button className="icon-btn" onClick={() => { setIsModalOpen(false); setEditingProduct(null); }}><X size={24} /></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Product Name</label>
                  <input required placeholder="e.g. Wireless Keyboard" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <input required placeholder="Electronics" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Unit Price ($)</label>
                    <input type="number" required placeholder="0.00" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Quantity</label>
                    <input type="number" required placeholder="100" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Min Stock Level</label>
                    <input type="number" required placeholder="5" value={formData.minStockLevel} onChange={e => setFormData({ ...formData, minStockLevel: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem', fontSize: '1rem', justifyContent: 'center' }}>
                  {editingProduct ? 'Update Asset' : 'Register Asset'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Toast toasts={toasts} removeToast={id => setToasts(prev => prev.filter(t => t.id !== id))} />
    </div>
  );
}
