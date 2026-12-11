import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  PackageOpen,
  X,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { PRODUCT_CATEGORIES } from '../components/ProductForm';
import { formatRupees } from '../utils/currency';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [appliedSearch, setAppliedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const paramQuery = searchParams.get('search') || '';
    if (paramQuery) setSearchTerm(paramQuery);
  }, [searchParams]);

  const fetchProducts = useCallback(async (searchValue, categoryValue, statusValue, sortValue) => {
    setLoading(true);
    try {
      const params = { sort: sortValue };
      if (searchValue.trim()) params.search = searchValue.trim();
      if (categoryValue !== 'All') params.category = categoryValue;
      if (statusValue !== 'all') params.status = statusValue;

      const res = await axiosClient.get('/products', { params });
      setProducts(res.data.products || []);
      setAppliedSearch(searchValue.trim());
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load inventory products', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchTerm, categoryFilter, statusFilter, sortBy);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchTerm, categoryFilter, statusFilter, sortBy, fetchProducts]);

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`/products/${productToDelete._id}`);
      showToast(`Deleted "${productToDelete.name}" from inventory`, 'success');
      setProductToDelete(null);
      fetchProducts(searchTerm, categoryFilter, statusFilter, sortBy);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const lowStockCount = products.filter(
    (p) => p.stockQuantity <= (p.lowStockThreshold ?? 10)
  ).length;
  const filteredUnits = products.reduce((sum, p) => sum + Number(p.stockQuantity || 0), 0);
  const filteredValue = products.reduce(
    (sum, p) => sum + Number(p.stockQuantity || 0) * Number(p.price || 0),
    0
  );

  const getStatusBadge = (product) => {
    const threshold = product.lowStockThreshold ?? 10;
    if (product.stockQuantity === 0) {
      return (
        <span className="badge badge-danger" data-testid="product-status-badge">
          <span className="badge-dot" />
          Out of Stock
        </span>
      );
    }
    if (product.stockQuantity <= threshold) {
      return (
        <span className="badge badge-warning" data-testid="product-status-badge">
          <span className="badge-dot" />
          Low Stock
        </span>
      );
    }
    return (
      <span className="badge badge-success" data-testid="product-status-badge">
        <span className="badge-dot" />
        In Stock
      </span>
    );
  };

  const getStockBarColor = (product) => {
    const threshold = product.lowStockThreshold ?? 10;
    if (product.stockQuantity === 0) return '#ef4444';
    if (product.stockQuantity <= threshold) return '#f59e0b';
    return '#10b981';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" data-testid="products-heading">
            Products / Inventory
          </h1>
          <p className="page-subtitle">
            Manage warehouse SKUs, Rupee (₹) pricing, suppliers, and stock thresholds.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            id="add-product-btn"
            data-testid="add-product-btn"
            className="btn btn-primary"
            onClick={() => navigate('/products/add')}
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="summary-strip">
        <div className="summary-chip">
          <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Showing SKUs</span>
          <strong className="tabular-nums" style={{ fontSize: 17 }}>{products.length}</strong>
        </div>
        <div className="summary-chip">
          <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Total Units in View</span>
          <strong className="tabular-nums" style={{ fontSize: 17 }}>
            {filteredUnits.toLocaleString('en-IN')}
          </strong>
        </div>
        <div className="summary-chip">
          <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>Stock Value (₹)</span>
          <strong className="tabular-nums" style={{ fontSize: 17, color: '#4f46e5' }}>
            {formatRupees(filteredValue, { whole: true })}
          </strong>
        </div>
      </div>

      {lowStockCount > 0 && (
        <div
          className="alert-banner warning"
          data-testid="inventory-low-stock-banner"
          role="status"
        >
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Low Stock Alert:</strong> {lowStockCount} product
            {lowStockCount > 1 ? 's are' : ' is'} currently at or below the reorder threshold.
          </div>
        </div>
      )}

      <div
        className="card"
        data-testid="products-card"
        data-applied-search={appliedSearch}
      >
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              id="product-search-input"
              data-testid="product-search-input"
              type="text"
              className="search-input"
              placeholder="Search by product name, SKU, category, or supplier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                data-testid="clear-search-btn"
                onClick={() => {
                  setSearchTerm('');
                  if (searchParams.get('search')) setSearchParams({});
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <select
              id="category-filter"
              data-testid="category-filter"
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              id="status-filter"
              data-testid="status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Stock Status</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>

            <select
              id="sort-filter"
              data-testid="sort-filter"
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="name_asc">Name: A → Z</option>
              <option value="stock_asc">Stock: Low → High</option>
              <option value="stock_desc">Stock: High → Low</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Loading warehouse inventory...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="state-box" data-testid="products-empty-state">
            <PackageOpen size={36} style={{ marginBottom: 10, opacity: 0.6 }} />
            <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
              No matching products found
            </div>
            <div style={{ fontSize: 13.5, marginBottom: 16 }}>
              Try adjusting your search query or add a new SKU to the warehouse.
            </div>
            {searchTerm || categoryFilter !== 'All' || statusFilter !== 'all' ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('All');
                  setStatusFilter('all');
                  if (searchParams.get('search')) setSearchParams({});
                }}
              >
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/products/add')}
              >
                Add First Product
              </button>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table" id="products-table" data-testid="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price / Value (₹)</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Supplier</th>
                  <th className="sticky-actions" style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const threshold = Math.max(product.lowStockThreshold || 10, 1);
                  const fillPct = Math.min(100, Math.round((product.stockQuantity / (threshold * 3)) * 100));
                  const lineTotal = Number(product.price || 0) * Number(product.stockQuantity || 0);
                  return (
                    <tr
                      key={product._id}
                      data-testid="product-row"
                      data-sku={product.sku}
                    >
                      <td>
                        <div className="product-cell-name" data-testid="product-name">
                          {product.name}
                        </div>
                        <div className="product-cell-sub">
                          {product.warehouseLocation || 'Zone A'} · Added{' '}
                          {new Date(product.createdAt).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td>
                        <span className="sku-code" data-testid="product-sku">
                          {product.sku}
                        </span>
                      </td>
                      <td>{product.category}</td>
                      <td>
                        <div className="tabular-nums" style={{ fontWeight: 600 }}>
                          {formatRupees(product.price)}
                        </div>
                        <div className="product-cell-sub tabular-nums">
                          Total: {formatRupees(lineTotal, { whole: true })}
                        </div>
                      </td>
                      <td>
                        <span className="tabular-nums" style={{ fontWeight: 700 }} data-testid="product-stock">
                          {product.stockQuantity}
                        </span>
                        <div className="stock-bar-mini" aria-hidden="true">
                          <div
                            className="stock-bar-mini-fill"
                            style={{
                              width: `${product.stockQuantity === 0 ? 100 : Math.max(12, fillPct)}%`,
                              backgroundColor: getStockBarColor(product),
                            }}
                          />
                        </div>
                      </td>
                      <td>{getStatusBadge(product)}</td>
                      <td>{product.supplier}</td>
                      <td className="sticky-actions">
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title={`Edit ${product.name}`}
                            data-testid="edit-product-btn"
                            onClick={() => navigate(`/products/edit/${product._id}`)}
                          >
                            <Edit2 size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{
                              background: '#fef2f2',
                              color: '#b91c1c',
                              border: '1px solid #fecaca',
                            }}
                            title={`Delete ${product.name}`}
                            data-testid="delete-product-btn"
                            onClick={() => setProductToDelete(product)}
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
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
        title="Delete Product"
        message={
          productToDelete
            ? `Are you sure you want to permanently remove "${productToDelete.name}" (${productToDelete.sku}) from warehouse inventory?`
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
