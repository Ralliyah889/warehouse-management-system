import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  PlusCircle,
  ArrowUpRight,
  BarChart3,
  RefreshCw,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatCompactRupees, formatRupees } from '../utils/currency';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartMetric, setChartMetric] = useState('units'); // 'units' | 'value'
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/dashboard');
      setData(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load dashboard overview', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !data) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Loading warehouse metrics...</p>
      </div>
    );
  }

  const summary = data?.summary || {
    totalProducts: 0,
    totalStockQuantity: 0,
    totalInventoryValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    inStockCount: 0,
  };
  const categories = data?.categoryBreakdown || [];
  const alerts = data?.alertProducts || [];
  const activities = data?.recentActivities || [];

  const maxChartMetric = Math.max(
    ...categories.map((c) => (chartMetric === 'value' ? c.totalValue : c.totalQuantity)),
    1
  );

  // Stock Health Donut math
  const totalSkus = Math.max(summary.totalProducts, 1);
  const inPct = Math.round((summary.inStockCount / totalSkus) * 100);
  const lowPct = Math.round((summary.lowStockCount / totalSkus) * 100);
  const outPct = Math.max(0, 100 - inPct - lowPct);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const inLen = (summary.inStockCount / totalSkus) * circumference;
  const lowLen = (summary.lowStockCount / totalSkus) * circumference;
  const outLen = (summary.outOfStockCount / totalSkus) * circumference;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" data-testid="dashboard-heading">
            Warehouse Overview
          </h1>
          <p className="page-subtitle">
            Real-time stock levels, Rupee (₹) valuation, replenishment alerts, and activity logs.
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={fetchDashboard}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/products/add')}
            data-testid="dashboard-add-product-btn"
          >
            <PlusCircle size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* Executive Summary Banner */}
      <div className="hero-banner">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="hero-banner-pill">
            <TrendingUp size={13} />
            Live Operations · Apex Central Hub
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.name || 'Alex Morgan'}
          </div>
          <div style={{ fontSize: 13.5, color: '#cbd5e1', marginTop: 4 }}>
            {summary.lowStockCount + summary.outOfStockCount > 0
              ? `${summary.lowStockCount + summary.outOfStockCount} SKUs currently require replenishment attention.`
              : 'All SKUs are operating within healthy stock thresholds.'}
          </div>
        </div>

        <div className="hero-banner-stat">
          <div style={{ fontSize: 11.5, color: '#c7d2fe', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
            <IndianRupee size={13} /> Total Inventory Valuation
          </div>
          <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
            {formatRupees(summary.totalInventoryValue, { whole: true })}
          </div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
            {formatCompactRupees(summary.totalInventoryValue)} across {summary.totalProducts} SKUs
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card indigo" data-testid="kpi-total-products">
          <div className="kpi-top">
            <span className="kpi-label">Total Products</span>
            <div className="kpi-icon indigo">
              <Package size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{summary.totalProducts}</div>
          <div className="kpi-meta">
            <span>Valuation {formatCompactRupees(summary.totalInventoryValue)}</span>
            <span className="badge badge-neutral">{categories.length} Categories</span>
          </div>
        </div>

        <div className="kpi-card navy" data-testid="kpi-total-stock">
          <div className="kpi-top">
            <span className="kpi-label">Total Stock Quantity</span>
            <div className="kpi-icon navy">
              <Boxes size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">
            {summary.totalStockQuantity.toLocaleString('en-IN')}
          </div>
          <div className="kpi-meta">
            <span>{summary.inStockCount} healthy SKUs</span>
            <span className="badge badge-success">{inPct}% Healthy</span>
          </div>
        </div>

        <div className="kpi-card amber" data-testid="kpi-low-stock">
          <div className="kpi-top">
            <span className="kpi-label">Low Stock Products</span>
            <div className="kpi-icon amber">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{summary.lowStockCount}</div>
          <div className="kpi-meta">
            <span>At or below threshold</span>
            <span className="badge badge-warning">{lowPct}% of SKUs</span>
          </div>
        </div>

        <div className="kpi-card red" data-testid="kpi-out-of-stock">
          <div className="kpi-top">
            <span className="kpi-label">Out of Stock Products</span>
            <div className="kpi-icon red">
              <XCircle size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{summary.outOfStockCount}</div>
          <div className="kpi-meta">
            <span>Immediate procurement</span>
            <span className="badge badge-danger">{outPct}% Critical</span>
          </div>
        </div>
      </div>

      {/* Chart & Quick Actions / Alerts */}
      <div className="dashboard-grid">
        <div className="card" data-testid="inventory-chart">
          <div className="card-header">
            <div>
              <h2 className="card-title">Inventory Overview Chart</h2>
              <p className="card-subtitle">
                {chartMetric === 'value'
                  ? 'Capital valuation (₹ INR) distributed across warehouse categories'
                  : 'Stock units distributed across warehouse categories'}
              </p>
            </div>
            <div className="segmented-control" role="group" aria-label="Chart metric toggle">
              <button
                type="button"
                className={`segmented-btn ${chartMetric === 'units' ? 'active' : ''}`}
                onClick={() => setChartMetric('units')}
              >
                Stock Units
              </button>
              <button
                type="button"
                className={`segmented-btn ${chartMetric === 'value' ? 'active' : ''}`}
                onClick={() => setChartMetric('value')}
              >
                Valuation (₹)
              </button>
            </div>
          </div>
          <div className="card-body">
            {/* Stock Health Donut Strip */}
            <div className="health-donut-wrap">
              <svg width="86" height="86" viewBox="0 0 86 86" aria-label="Stock health distribution">
                <circle cx="43" cy="43" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
                {summary.inStockCount > 0 && (
                  <circle
                    cx="43"
                    cy="43"
                    r={radius}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="10"
                    strokeDasharray={`${inLen} ${circumference}`}
                    strokeDashoffset={0}
                    transform="rotate(-90 43 43)"
                  />
                )}
                {summary.lowStockCount > 0 && (
                  <circle
                    cx="43"
                    cy="43"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="10"
                    strokeDasharray={`${lowLen} ${circumference}`}
                    strokeDashoffset={-inLen}
                    transform="rotate(-90 43 43)"
                  />
                )}
                {summary.outOfStockCount > 0 && (
                  <circle
                    cx="43"
                    cy="43"
                    r={radius}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="10"
                    strokeDasharray={`${outLen} ${circumference}`}
                    strokeDashoffset={-(inLen + lowLen)}
                    transform="rotate(-90 43 43)"
                  />
                )}
                <text
                  x="43"
                  y="41"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {summary.totalProducts}
                </text>
                <text x="43" y="54" textAnchor="middle" fontSize="9.5" fill="#64748b">
                  SKUs
                </text>
              </svg>

              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>
                  SKU Stock Health Distribution
                </div>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 12.5 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#10b981' }} />
                    In Stock: <strong>{summary.inStockCount}</strong> ({inPct}%)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#f59e0b' }} />
                    Low Stock: <strong>{summary.lowStockCount}</strong> ({lowPct}%)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ef4444' }} />
                    Out of Stock: <strong>{summary.outOfStockCount}</strong> ({outPct}%)
                  </span>
                </div>
              </div>
            </div>

            {categories.length === 0 ? (
              <div className="state-box" style={{ padding: '24px 0' }}>
                No category inventory data available yet.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 14,
                    height: 175,
                    padding: '10px 8px 8px',
                    borderBottom: '1px solid var(--border-color)',
                    marginBottom: 18,
                  }}
                >
                  {categories.map((cat) => {
                    const currentVal = chartMetric === 'value' ? cat.totalValue : cat.totalQuantity;
                    const heightPct = Math.max(12, Math.round((currentVal / maxChartMetric) * 100));
                    return (
                      <div
                        key={cat.category}
                        style={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          height: '100%',
                          justifyContent: 'flex-end',
                          gap: 6,
                        }}
                      >
                        <span
                          className="tabular-nums"
                          style={{ fontSize: 11.5, fontWeight: 600, color: '#475569' }}
                        >
                          {chartMetric === 'value'
                            ? formatCompactRupees(cat.totalValue)
                            : cat.totalQuantity}
                        </span>
                        <div
                          title={`${cat.category}: ${cat.totalQuantity} units · ${formatRupees(cat.totalValue)}`}
                          style={{
                            width: '100%',
                            maxWidth: 48,
                            height: `${heightPct}%`,
                            borderRadius: '9px 9px 4px 4px',
                            background:
                              chartMetric === 'value'
                                ? 'linear-gradient(180deg, #0ea5e9 0%, #4f46e5 100%)'
                                : 'linear-gradient(180deg, #6366f1 0%, #312e81 100%)',
                            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)',
                            transition: 'height 320ms ease',
                          }}
                        />
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 500,
                            color: '#64748b',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '100%',
                          }}
                        >
                          {cat.category}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="chart-list">
                  {categories.map((cat) => {
                    const currentVal = chartMetric === 'value' ? cat.totalValue : cat.totalQuantity;
                    const pct = Math.round((currentVal / maxChartMetric) * 100);
                    return (
                      <div className="chart-row" key={cat.category}>
                        <div className="chart-row-head">
                          <span style={{ fontWeight: 600 }}>{cat.category}</span>
                          <span className="tabular-nums" style={{ color: '#475569' }}>
                            {cat.productCount} SKUs · {cat.totalQuantity} units ·{' '}
                            <strong>{formatRupees(cat.totalValue, { whole: true })}</strong>
                          </span>
                        </div>
                        <div className="chart-bar-track">
                          <div className="chart-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" data-testid="quick-actions">
            <div className="card-header">
              <div>
                <h2 className="card-title">Quick Actions</h2>
                <p className="card-subtitle">Common warehouse operator shortcuts</p>
              </div>
            </div>
            <div className="card-body">
              <div className="quick-actions-grid">
                <button
                  type="button"
                  className="quick-action-tile"
                  onClick={() => navigate('/products/add')}
                >
                  <PlusCircle size={18} color="#4f46e5" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>Add Product</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>Create new SKU</div>
                  </div>
                </button>
                <button
                  type="button"
                  className="quick-action-tile"
                  onClick={() => navigate('/products')}
                >
                  <Package size={18} color="#0f172a" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>View Inventory</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>Search &amp; edit</div>
                  </div>
                </button>
                <button
                  type="button"
                  className="quick-action-tile"
                  onClick={() => navigate('/stock')}
                >
                  <Boxes size={18} color="#d97706" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>Adjust Stock</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>Inbound / outbound</div>
                  </div>
                </button>
                <button
                  type="button"
                  className="quick-action-tile"
                  onClick={() => navigate('/reports')}
                >
                  <BarChart3 size={18} color="#047857" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>View Reports</div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>₹ Valuation &amp; CSV</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="card" data-testid="low-stock-alerts">
            <div className="card-header">
              <div>
                <h2 className="card-title">Low Stock Alerts</h2>
                <p className="card-subtitle">Items at or below reorder threshold</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/stock')}
              >
                Restock All <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="card-body" style={{ paddingTop: 10, paddingBottom: 10 }}>
              {alerts.length === 0 ? (
                <p style={{ margin: '10px 0', fontSize: 13.5, color: '#047857' }}>
                  All inventory items are adequately stocked.
                </p>
              ) : (
                <div className="activity-list">
                  {alerts.map((item) => (
                    <div className="activity-item" key={item._id}>
                      <div>
                        <div className="activity-title">{item.name}</div>
                        <div className="activity-desc">
                          {item.sku} · Threshold: {item.lowStockThreshold} ·{' '}
                          {formatRupees(item.price, { whole: true })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/stock')}
                        className={`badge tabular-nums ${
                          item.stockQuantity === 0 ? 'badge-danger' : 'badge-warning'
                        }`}
                        style={{ cursor: 'pointer' }}
                        title="Open Stock Management to restock"
                      >
                        <span className="badge-dot" />
                        {item.stockQuantity === 0
                          ? 'Out of Stock'
                          : `${item.stockQuantity} left`}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Inventory Activities */}
      <div className="card" data-testid="recent-activities">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Inventory Activities</h2>
            <p className="card-subtitle">Latest stock movements, SKU additions, and updates</p>
          </div>
        </div>
        <div className="card-body" style={{ paddingTop: 8, paddingBottom: 8 }}>
          {activities.length === 0 ? (
            <div className="state-box" style={{ padding: '24px 0' }}>
              No recent inventory activities recorded.
            </div>
          ) : (
            <div className="activity-list">
              {activities.map((act) => (
                <div className="activity-item" key={act._id}>
                  <div>
                    <div className="activity-title">
                      {act.productName}{' '}
                      <span className="sku-code" style={{ marginLeft: 6 }}>
                        {act.sku}
                      </span>
                    </div>
                    <div className="activity-desc">
                      {act.notes || act.action} · By {act.performedBy}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      className={`badge ${
                        act.action === 'DELETED' || act.action === 'STOCK_DECREASED'
                          ? 'badge-warning'
                          : 'badge-success'
                      }`}
                    >
                      {act.action.replace(/_/g, ' ')}
                    </span>
                    <div className="activity-time" style={{ marginTop: 4 }}>
                      {new Date(act.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
