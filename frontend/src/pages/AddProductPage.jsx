import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import ProductForm from '../components/ProductForm';

export default function AddProductPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      await axiosClient.post('/products', payload);
      showToast(`Product "${payload.name}" added to inventory`, 'success');
      navigate('/products');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add product.';
      setServerError(msg);
      if (err.response?.data?.errors) {
        setServerFieldErrors(err.response.data.errors);
      }
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
          <h1 className="page-title" data-testid="add-product-heading">
            Add New Product
          </h1>
          <p className="page-subtitle">
            Register a new SKU with initial stock quantity, supplier, and alert threshold.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Product Specifications</h2>
            <p className="card-subtitle">Fields marked with * are mandatory</p>
          </div>
        </div>
        <div className="card-body">
          <ProductForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/products')}
            submitLabel="Create Product"
            submitting={submitting}
            serverError={serverError}
            serverFieldErrors={serverFieldErrors}
          />
        </div>
      </div>
    </div>
  );
}
