import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Packaging',
  'Safety Gear',
  'Hardware',
  'Logistics',
  'Cold Storage',
  'Office Supplies',
];

const DEFAULT_VALUES = {
  name: '',
  sku: '',
  category: '',
  description: '',
  price: '',
  stockQuantity: '',
  lowStockThreshold: '10',
  supplier: '',
  warehouseLocation: 'Zone A',
};

export default function ProductForm({
  initialValues = DEFAULT_VALUES,
  onSubmit,
  onCancel,
  submitLabel = 'Save Product',
  submitting = false,
  isEdit = false,
  serverError = '',
  serverFieldErrors = {},
}) {
  const [values, setValues] = useState({ ...DEFAULT_VALUES, ...initialValues });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues({ ...DEFAULT_VALUES, ...initialValues });
  }, [initialValues]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const validate = (formValues) => {
    const nextErrors = {};

    if (!formValues.name || !formValues.name.trim()) {
      nextErrors.name = 'Product name is required';
    }
    if (!formValues.sku || !formValues.sku.trim()) {
      nextErrors.sku = 'SKU / Product ID is required';
    }
    if (!formValues.category || !formValues.category.trim()) {
      nextErrors.category = 'Category is required';
    }
    if (!formValues.supplier || !formValues.supplier.trim()) {
      nextErrors.supplier = 'Supplier is required';
    }

    if (
      formValues.price === '' ||
      formValues.price === null ||
      formValues.price === undefined ||
      String(formValues.price).trim() === ''
    ) {
      nextErrors.price = 'Price is required';
    } else {
      const priceNum = Number(formValues.price);
      if (Number.isNaN(priceNum)) {
        nextErrors.price = 'Price must be a valid number';
      } else if (priceNum < 0) {
        nextErrors.price = 'Price cannot be negative';
      }
    }

    if (
      formValues.stockQuantity === '' ||
      formValues.stockQuantity === null ||
      formValues.stockQuantity === undefined ||
      String(formValues.stockQuantity).trim() === ''
    ) {
      nextErrors.stockQuantity = 'Stock quantity is required';
    } else {
      const stockNum = Number(formValues.stockQuantity);
      if (Number.isNaN(stockNum) || !Number.isInteger(stockNum)) {
        nextErrors.stockQuantity = 'Stock quantity must be a whole number';
      } else if (stockNum < 0) {
        nextErrors.stockQuantity = 'Stock quantity cannot be negative';
      }
    }

    if (String(formValues.lowStockThreshold ?? '').trim() !== '') {
      const thresholdNum = Number(formValues.lowStockThreshold);
      if (Number.isNaN(thresholdNum) || !Number.isInteger(thresholdNum)) {
        nextErrors.lowStockThreshold = 'Low stock threshold must be a whole number';
      } else if (thresholdNum < 0) {
        nextErrors.lowStockThreshold = 'Low stock threshold cannot be negative';
      }
    }

    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim().toUpperCase(),
      category: values.category.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      stockQuantity: Number(values.stockQuantity),
      lowStockThreshold:
        values.lowStockThreshold === '' ? 10 : Number(values.lowStockThreshold),
      supplier: values.supplier.trim(),
      warehouseLocation: values.warehouseLocation.trim() || 'Zone A',
    });
  };

  const combinedBannerError = serverError || (Object.keys(errors).length > 0 ? Object.values(errors)[0] : '');

  return (
    <form
      id={isEdit ? 'edit-product-form' : 'add-product-form'}
      noValidate
      onSubmit={handleSubmit}
    >
      {combinedBannerError && (
        <div
          className="alert-banner danger"
          role="alert"
          id="form-error-banner"
          data-testid="form-error-banner"
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>{combinedBannerError}</div>
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="product-name">
            Product Name <span className="required-star">*</span>
          </label>
          <input
            id="product-name"
            name="name"
            data-testid="input-product-name"
            type="text"
            className={`form-input ${errors.name ? 'has-error' : ''}`}
            placeholder="e.g. Industrial Barcode Scanner"
            value={values.name}
            onChange={handleChange}
          />
          {errors.name && (
            <span className="field-error" data-testid="error-name">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-sku">
            SKU / Product ID <span className="required-star">*</span>
          </label>
          <input
            id="product-sku"
            name="sku"
            data-testid="input-product-sku"
            type="text"
            className={`form-input ${errors.sku ? 'has-error' : ''}`}
            placeholder="e.g. WMS-EL-9001"
            value={values.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <span className="field-error" data-testid="error-sku">
              {errors.sku}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-category">
            Category <span className="required-star">*</span>
          </label>
          <select
            id="product-category"
            name="category"
            data-testid="input-product-category"
            className={`form-select ${errors.category ? 'has-error' : ''}`}
            value={values.category}
            onChange={handleChange}
          >
            <option value="">Select category...</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" data-testid="error-category">
              {errors.category}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-supplier">
            Supplier <span className="required-star">*</span>
          </label>
          <input
            id="product-supplier"
            name="supplier"
            data-testid="input-product-supplier"
            type="text"
            className={`form-input ${errors.supplier ? 'has-error' : ''}`}
            placeholder="e.g. Zebra Logistics Tech"
            value={values.supplier}
            onChange={handleChange}
          />
          {errors.supplier && (
            <span className="field-error" data-testid="error-supplier">
              {errors.supplier}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-price">
            Unit Price (₹) <span className="required-star">*</span>
          </label>
          <input
            id="product-price"
            name="price"
            data-testid="input-product-price"
            type="number"
            step="0.01"
            className={`form-input ${errors.price ? 'has-error' : ''}`}
            placeholder="0.00"
            value={values.price}
            onChange={handleChange}
          />
          {errors.price && (
            <span className="field-error" data-testid="error-price">
              {errors.price}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-stock">
            Stock Quantity <span className="required-star">*</span>
          </label>
          <input
            id="product-stock"
            name="stockQuantity"
            data-testid="input-product-stock"
            type="number"
            step="1"
            className={`form-input ${errors.stockQuantity ? 'has-error' : ''}`}
            placeholder="0"
            value={values.stockQuantity}
            onChange={handleChange}
          />
          {errors.stockQuantity && (
            <span className="field-error" data-testid="error-stockQuantity">
              {errors.stockQuantity}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-threshold">
            Low Stock Alert Threshold
          </label>
          <input
            id="product-threshold"
            name="lowStockThreshold"
            data-testid="input-product-threshold"
            type="number"
            step="1"
            className={`form-input ${errors.lowStockThreshold ? 'has-error' : ''}`}
            placeholder="10"
            value={values.lowStockThreshold}
            onChange={handleChange}
          />
          {errors.lowStockThreshold ? (
            <span className="field-error" data-testid="error-lowStockThreshold">
              {errors.lowStockThreshold}
            </span>
          ) : (
            <span className="field-hint">
              Alerts trigger when stock falls at or below this quantity.
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="product-location">
            Warehouse Bin / Location
          </label>
          <input
            id="product-location"
            name="warehouseLocation"
            data-testid="input-product-location"
            type="text"
            className="form-input"
            placeholder="e.g. Aisle A-04"
            value={values.warehouseLocation}
            onChange={handleChange}
          />
        </div>

        <div className="form-group full-width">
          <label className="form-label" htmlFor="product-description">
            Description
          </label>
          <textarea
            id="product-description"
            name="description"
            data-testid="input-product-description"
            rows={3}
            className="form-textarea"
            placeholder="Optional specification, dimensions, or handling notes..."
            value={values.description}
            onChange={handleChange}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
        <button
          type="button"
          id={isEdit ? 'cancel-edit-btn' : 'cancel-product-btn'}
          data-testid={isEdit ? 'cancel-edit-btn' : 'cancel-product-btn'}
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          id={isEdit ? 'save-product-btn' : 'submit-product-btn'}
          data-testid={isEdit ? 'save-product-btn' : 'submit-product-btn'}
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
