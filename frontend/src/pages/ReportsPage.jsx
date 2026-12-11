import React, { useEffect, useState } from 'react';
import { Download, AlertTriangle, Layers, IndianRupee, Boxes, Truck } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import { formatCompactRupees, formatRupees } from '../utils/currency';

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    axiosClient
      .get('/reports')
      .then((res) => setReport(res.data))
      .catch((err) => showToast(err.response?.data?.message || 'Failed to load reports', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleExportCsv = () => {
    if (!report?.products?.length) {
      showToast('No products to export', 'warning');
      return;
    }

    const headers = [
      'SKU',
      'Product Name',
      'Category',
      'Unit Price (INR)',
      'Stock Quantity',
      'Total Stock Value (INR)',
      'Low Stock Threshold',
      'Supplier',
      'Location',
      'Stock Status',
      'Created Date',
    ];

    const rows = report.products.map((p) => [
      `"${p.sku}"`,
      `"${String(p.name).replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.price,
      p.stockQuantity,
      (Number(p.price) * Number(p.stockQuantity)).toFixed(2),
      p.lowStockThreshold,
      `"${String(p.supplier).replace(/"/g, '""')}"`,
      `"${p.warehouseLocation || 'Zone A'}"`,
      `"${p.stockStatus}"`,
      `"${new Date(p.createdAt).toISOString()}"`,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `wms-inventory-report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Inventory CSV report downloaded', 'success');
  };

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Generating warehouse analytics...</p>
      </div>
    );
  }

  const totals = report?.totals || { totalSkus: 0, totalUnits: 0, totalValue: 0, reorderCount: 0 };
  const categories = report?.categorySummary || [];
  const suppliers = report?.supplierSummary || [];
  const alerts = report?.lowAndOutProducts || [];
  const activities = report?.recentActivities || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" data-testid="reports-heading">
            Inventory Reports
          </h1>
          <p className="page-subtitle">
            Stock valuation in Indian Rupees (₹), supplier breakdown, reorder alerts, and audit trail.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportCsv}
            data-testid="export-csv-btn"
          >
            <Download size={16} />
            Export Inventory CSV
          </button>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="kpi-card indigo">
          <div className="kpi-top">
            <span className="kpi-label">Total Inventory Valuation</span>
            <div className="kpi-icon indigo">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{formatRupees(totals.totalValue, { whole: true })}</div>
          <div className="kpi-meta">
            <span>{formatCompactRupees(totals.totalValue)} across {totals.totalSkus} SKUs</span>
          </div>
        </div>

        <div className="kpi-card navy">
          <div className="kpi-top">
            <span className="kpi-label">Total Warehouse Units</span>
            <div className="kpi-icon navy">
              <Boxes size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{totals.totalUnits.toLocaleString('en-IN')}</div>
          <div className="kpi-meta">{categories.length} stocked categories</div>
        </div>

        <div className="kpi-card amber">
          <div className="kpi-top">
            <span className="kpi-label">Reorder Attention Required</span>
            <div className="kpi-icon amber">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="kpi-value tabular-nums">{totals.reorderCount}</div>
          <div className="kpi-meta">Low stock and out-of-stock SKUs</div>
        </div>
      </div>

      <div className="dashboard-bottom-grid" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Valuation by Category (₹)</h2>
              <p className="card-subtitle">Capital allocation across inventory groups</p>
            </div>
            <Layers size={18} color="#64748b" />
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>SKUs</th>
                  <th>Total Units</th>
                  <th>Total Value (₹)</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.category}>
                    <td style={{ fontWeight: 600 }}>{cat.category}</td>
                    <td className="tabular-nums">{cat.skuCount}</td>
                    <td className="tabular-nums">{cat.totalUnits.toLocaleString('en-IN')}</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {formatRupees(cat.totalValue, { whole: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Valuation by Supplier (₹)</h2>
              <p className="card-subtitle">Vendor inventory concentration</p>
            </div>
            <Truck size={18} color="#64748b" />
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>SKUs</th>
                  <th>Units</th>
                  <th>Value (₹)</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((sup) => (
                  <tr key={sup.supplier}>
                    <td style={{ fontWeight: 600 }}>{sup.supplier}</td>
                    <td className="tabular-nums">{sup.skuCount}</td>
                    <td className="tabular-nums">{sup.totalUnits.toLocaleString('en-IN')}</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {formatRupees(sup.totalValue, { whole: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Replenishment Priority List</h2>
            <p className="card-subtitle">SKUs at or below threshold requiring purchase orders</p>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Supplier</th>
                <th>Unit Price (₹)</th>
                <th>On Hand</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                    No items require replenishment.
                  </td>
                </tr>
              ) : (
                alerts.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <span className="sku-code">{item.sku}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td>{item.supplier}</td>
                    <td className="tabular-nums">{formatRupees(item.price)}</td>
                    <td className="tabular-nums">{item.stockQuantity}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.stockQuantity === 0 ? 'badge-danger' : 'badge-warning'
                        }`}
                      >
                        {item.stockQuantity === 0 ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Audit &amp; Movement Log</h2>
            <p className="card-subtitle">Latest 30 inventory mutations recorded in MongoDB</p>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Product</th>
                <th>SKU</th>
                <th>Delta</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((act) => (
                <tr key={act._id}>
                  <td style={{ fontSize: 12.5, color: '#64748b' }}>
                    {new Date(act.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <span className="badge badge-neutral">{act.action.replace(/_/g, ' ')}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{act.productName}</td>
                  <td>
                    <span className="sku-code">{act.sku}</span>
                  </td>
                  <td className="tabular-nums">
                    {act.quantityChange > 0 ? `+${act.quantityChange}` : act.quantityChange}
                  </td>
                  <td>{act.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
