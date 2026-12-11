import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const [form, setForm] = useState({
    warehouseName: '',
    warehouseCode: '',
    defaultLowStockThreshold: 10,
    currency: 'INR',
    lowStockAlertsEnabled: true,
    autoReorderNotification: true,
    managerEmail: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    axiosClient
      .get('/settings')
      .then((res) => {
        if (res.data?.settings) {
          setForm({
            warehouseName: res.data.settings.warehouseName || '',
            warehouseCode: res.data.settings.warehouseCode || '',
            defaultLowStockThreshold: res.data.settings.defaultLowStockThreshold ?? 10,
            currency: res.data.settings.currency || 'INR',
            lowStockAlertsEnabled: Boolean(res.data.settings.lowStockAlertsEnabled),
            autoReorderNotification: Boolean(res.data.settings.autoReorderNotification),
            managerEmail: res.data.settings.managerEmail || '',
          });
        }
      })
      .catch((err) => showToast(err.response?.data?.message || 'Failed to load settings', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const thresholdVal = Number(form.defaultLowStockThreshold);
    if (!form.warehouseName.trim() || !form.warehouseCode.trim()) {
      showToast('Warehouse name and facility code are required', 'error');
      return;
    }
    if (
      String(form.defaultLowStockThreshold).trim() === '' ||
      Number.isNaN(thresholdVal) ||
      !Number.isInteger(thresholdVal) ||
      thresholdVal < 0
    ) {
      showToast('Default low stock threshold must be a non-negative whole number', 'error');
      return;
    }

    setSaving(true);
    try {
      await axiosClient.put('/settings', {
        ...form,
        defaultLowStockThreshold: thresholdVal,
      });
      showToast('Warehouse settings saved successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Loading warehouse configuration...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title" data-testid="settings-heading">
            Settings
          </h1>
          <p className="page-subtitle">
            Configure facility metadata, default reorder thresholds, and alert preferences.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Warehouse Configuration</h2>
            <p className="card-subtitle">Changes persist directly to MongoDB settings collection</p>
          </div>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="warehouse-name">
                  Warehouse Name
                </label>
                <input
                  id="warehouse-name"
                  type="text"
                  className="form-input"
                  value={form.warehouseName}
                  onChange={(e) => setForm({ ...form, warehouseName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="warehouse-code">
                  Facility Code
                </label>
                <input
                  id="warehouse-code"
                  type="text"
                  className="form-input"
                  value={form.warehouseCode}
                  onChange={(e) => setForm({ ...form, warehouseCode: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="default-threshold">
                  Default Low Stock Threshold
                </label>
                <input
                  id="default-threshold"
                  type="number"
                  min="0"
                  className="form-input"
                  value={form.defaultLowStockThreshold}
                  onChange={(e) => setForm({ ...form, defaultLowStockThreshold: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="currency-select">
                  Valuation Currency
                </label>
                <select
                  id="currency-select"
                  className="form-select"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="manager-email">
                  Operations Manager Alert Email
                </label>
                <input
                  id="manager-email"
                  type="email"
                  className="form-input"
                  value={form.managerEmail}
                  onChange={(e) => setForm({ ...form, managerEmail: e.target.value })}
                />
              </div>

              <div className="form-group full-width" style={{ gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.lowStockAlertsEnabled}
                    onChange={(e) =>
                      setForm({ ...form, lowStockAlertsEnabled: e.target.checked })
                    }
                  />
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    Enable Low Stock Dashboard &amp; Inventory Alert Banners
                  </span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.autoReorderNotification}
                    onChange={(e) =>
                      setForm({ ...form, autoReorderNotification: e.target.checked })
                    }
                  />
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    Flag Zero-Stock SKUs for Automatic Procurement Review
                  </span>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
                data-testid="save-settings-btn"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
