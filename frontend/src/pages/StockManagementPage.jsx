import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Minus, Check, AlertCircle, Trash2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatRupees } from '../utils/currency';

export default function StockManagementPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [onlyAlerts, setOnlyAlerts] = useState(false);
  const [customValues, setCustomValues] = useState({});
  const [notesValues, setNotesValues] = useState({});
  const [stockError, setStockError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const fetchProducts = useCallback(async (searchQuery) => {
    setLoading(true);
    try {
      const params = searchQuery.trim() ? { search: searchQuery.trim() } : {};
      const res = await axiosClient.get('/products', { params });
      const list = res.data.products || [];
      setProducts(list);
      const initialInputs = {};
      list.forEach((p) => {
        initialInputs[p._id] = String(p.stockQuantity);
      });
      setCustomValues(initialInputs);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load stock items', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(search), 180);
    return () => clearTimeout(timer);
  }, [search, fetchProducts]);

  const handleAdjust = async (product, delta) => {
    setStockError('');
    if (product.stockQuantity + delta < 0) {
      const msg = `Cannot decrease ${product.sku} by ${Math.abs(delta)}: Stock quantity cannot be negative.`;
      setStockError(msg);
      showToast(msg, 'error');
      return;
    }

    setBusyId(product._id);
    try {
      const res = await axiosClient.patch(`/products/${product._id}/stock`, {
        mode: 'adjust',
        adjustment: delta,
        notes: delta > 0 ? `Restocked +${delta} units` : `Dispatched ${Math.abs(delta)} units`,
      });
      const updated = res.data.product;
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      setCustomValues((prev) => ({ ...prev, [updated._id]: String(updated.stockQuantity) }));
      showToast(`Updated ${updated.sku} stock to ${updated.stockQuantity}`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to adjust stock';
      setStockError(msg);
      showToast(msg, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetStock = async (product) => {
    setStockError('');
    const rawVal = customValues[product._id];
    const parsed = Number(rawVal);

    if (rawVal === '' || rawVal === undefined || Number.isNaN(parsed) || !Number.isInteger(parsed)) {
      const msg = 'Stock quantity must be a whole number.';
      setStockError(msg);
      showToast(msg, 'error');
      return;
    }
    if (parsed < 0) {
      const msg = 'Stock quantity cannot be negative.';
      setStockError(msg);
      showToast(msg, 'error');
      return;
    }

    setBusyId(product._id);
    try {
      const res = await axiosClient.patch(`/products/${product._id}/stock`, {
        mode: 'set',
        stockQuantity: parsed,
        notes: notesValues[product._id] || 'Manual stock count update',
      });
      const updated = res.data.product;
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      setNotesValues((prev) => ({ ...prev, [updated._id]: '' }));
      showToast(`Set ${updated.sku} stock quantity to ${updated.stockQuantity}`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to set stock';
      setStockError(msg);
      showToast(msg, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`/products/${productToDelete._id}`);
      showToast(`Deleted "${productToDelete.name}" (${productToDelete.sku})`, 'success');
      setProducts((prev) => prev.filter((p) => p._id !== productToDelete._id));
      setProductToDelete(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete stock item', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const visibleProducts = onlyAlerts
    ? products.filter((p) => p.stockQuantity <= p.lowStockThreshold)
    : products;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" data-testid="stock-heading">
            Stock Management
          </h1>
          <p className="page-subtitle">
            Execute inbound restocks, outbound dispatches, cycle-count overrides, or remove discontinued SKUs.
          </p>
        </div>

        <div className="segmented-control">
          <button
            type="button"
            className={`segmented-btn ${!onlyAlerts ? 'active' : ''}`}
            onClick={() => setOnlyAlerts(false)}
          >
            All SKUs ({products.length})
          </button>
          <button
            type="button"
            className={`segmented-btn ${onlyAlerts ? 'active' : ''}`}
            onClick={() => setOnlyAlerts(true)}
          >
            Needs Restock ({products.filter((p) => p.stockQuantity <= p.lowStockThreshold).length})
          </button>
        </div>
      </div>

      {stockError && (
        <div
          className="alert-banner danger"
          role="alert"
          data-testid="stock-error-banner"
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{stockError}</span>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              id="stock-search-input"
              data-testid="stock-search-input"
              type="text"
              className="search-input"
              placeholder="Search SKU or product name for stock adjustment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: 13, color: '#64748b' }}>
            {visibleProducts.length} item{visibleProducts.length !== 1 ? 's' : ''} shown
          </span>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Loading stock console...</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table" data-testid="stock-table">
              <thead>
                <tr>
                  <th>Product &amp; SKU</th>
                  <th>Current Stock</th>
                  <th>Value (₹)</th>
                  <th>Quick Adjust</th>
                  <th>Set Quantity</th>
                  <th>Note</th>
                  <th className="sticky-actions" style={{ textAlign: 'right' }}>Delete</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => {
                  const isBusy = busyId === product._id;
                  return (
                    <tr key={product._id} data-sku={product.sku}>
                      <td>
                        <div className="product-cell-name">{product.name}</div>
                        <span className="sku-code" style={{ marginTop: 4 }}>
                          {product.sku}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span
                            className="tabular-nums"
                            style={{ fontWeight: 700, fontSize: 15 }}
                            data-testid={`stock-current-${product.sku}`}
                          >
                            {product.stockQuantity}
                          </span>
                          {product.stockQuantity === 0 ? (
                            <span className="badge badge-danger">Out</span>
                          ) : product.stockQuantity <= product.lowStockThreshold ? (
                            <span className="badge badge-warning">Low</span>
                          ) : (
                            <span className="badge badge-success">OK</span>
                          )}
                        </div>
                        <div className="product-cell-sub">Min: {product.lowStockThreshold}</div>
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 600 }}>
                        {formatRupees(product.stockQuantity * product.price, { whole: true })}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleAdjust(product, -10)}
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleAdjust(product, -1)}
                          >
                            <Minus size={12} />1
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleAdjust(product, 1)}
                          >
                            <Plus size={12} />1
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleAdjust(product, 10)}
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input
                            type="number"
                            className="form-input"
                            style={{ width: 78, padding: '6px 8px' }}
                            data-testid={`stock-input-${product.sku}`}
                            value={customValues[product._id] ?? ''}
                            onChange={(e) =>
                              setCustomValues((prev) => ({
                                ...prev,
                                [product._id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            data-testid={`stock-save-${product.sku}`}
                            disabled={isBusy}
                            onClick={() => handleSetStock(product)}
                          >
                            <Check size={13} />
                            Apply
                          </button>
                        </div>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-input"
                          style={{ width: 120, padding: '6px 8px', fontSize: 12.5 }}
                          placeholder="Audit note"
                          value={notesValues[product._id] ?? ''}
                          onChange={(e) =>
                            setNotesValues((prev) => ({
                              ...prev,
                              [product._id]: e.target.value,
                            }))
                          }
                        />
                      </td>
                      <td className="sticky-actions" style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{
                            background: '#fef2f2',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                          }}
                          data-testid={`stock-delete-${product.sku}`}
                          disabled={isBusy}
                          onClick={() => setProductToDelete(product)}
                          title={`Delete ${product.name}`}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Delete Stock Item"
        message={
          productToDelete
            ? `Are you sure you want to permanently delete "${productToDelete.name}" (${productToDelete.sku}) from warehouse stock?`
            : ''
        }
        confirmLabel="Confirm Delete"
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
