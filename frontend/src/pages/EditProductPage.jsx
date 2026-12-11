import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import ProductForm from '../components/ProductForm';

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    axiosClient
      .get(`/products/${id}`)
      .then((res) => {
        if (active && res.data?.product) {
          const p = res.data.product;
          setInitialValues({
            name: p.name || '',
            sku: p.sku || '',
            category: p.category || '',
            description: p.description || '',
            price: String(p.price ?? ''),
            stockQuantity: String(p.stockQuantity ?? ''),
            lowStockThreshold: String(p.lowStockThreshold ?? 10),
            supplier: p.supplier || '',
            warehouseLocation: p.warehouseLocation || 'Zone A',
          });
        }
      })
      .catch((err) => {
        showToast(err.response?.data?.message || 'Unable to load product details', 'error');
        navigate('/products');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, navigate, showToast]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      await axiosClient.put(`/products/${id}`, payload);
      showToast(`Product "${payload.name}" updated successfully`, 'success');
      navigate('/products');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update product.';
      setServerError(msg);
      if (err.response?.data?.errors) {
        setServerFieldErrors(err.response.data.errors);
      }
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Loading product record...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 8, paddingLeft: 0 }}
            onClick={() => navigate('/products')}
          >
            <ArrowLeft size={15} />
            Back to Inventory
          </button>
          <h1 className="page-title" data-testid="edit-product-heading">
            Edit Product
          </h1>
          <p className="page-subtitle">
            Update product details, stock levels, supplier, or reorder thresholds.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Modify Product Record</h2>
            <p className="card-subtitle">Changes immediately update warehouse metrics and alerts</p>
          </div>
        </div>
        <div className="card-body">
          {initialValues && (
            <ProductForm
              initialValues={initialValues}
              onSubmit={handleUpdate}
              onCancel={() => navigate('/products')}
              submitLabel="Save Changes"
              submitting={submitting}
              isEdit
              serverError={serverError}
              serverFieldErrors={serverFieldErrors}
            />
          )}
        </div>
      </div>
    </div>
  );
}
