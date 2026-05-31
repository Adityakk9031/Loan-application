import { useState } from 'react';
import { api } from '../api';

const LANGUAGES = ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'English'];

const EMPTY = { name: '', mobile: '', amount: '', purpose: '', language: '' };

function validate(fields) {
  const errs = {};
  if (!fields.name.trim() || fields.name.trim().length < 2)
    errs.name = 'Full name must be at least 2 characters.';
  if (!/^\+?[0-9]{7,15}$/.test(fields.mobile.trim()))
    errs.mobile = 'Enter a valid mobile number (7–15 digits).';
  if (!fields.amount || isNaN(+fields.amount) || +fields.amount <= 0)
    errs.amount = 'Enter a valid loan amount greater than 0.';
  if (!fields.purpose.trim() || fields.purpose.trim().length < 3)
    errs.purpose = 'Loan purpose must be at least 3 characters.';
  if (!LANGUAGES.includes(fields.language))
    errs.language = 'Select a preferred language.';
  return errs;
}

export default function Apply() {
  const [fields,  setFields]  = useState(EMPTY);
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);
  const [apiErr,  setApiErr]  = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setFields(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(fields);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setApiErr('');
    try {
      const app = await api.submitApplication(fields);
      setCreated(app);
      setFields(EMPTY);
      setErrors({});
    } catch (err) {
      setApiErr(err.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <div className="page">
        <div className="confirm-box">
          <h2>Application Submitted!</h2>
          <p style={{ marginBottom: '1rem', color: '#374151' }}>
            Your loan application has been received. Keep your reference number handy.
          </p>
          <p className="ref">{created.id}</p>
          <p style={{ marginTop: '.5rem', fontSize: '.85rem', color: '#6b7280' }}>
            Our team will review your application and get back to you.
          </p>
          <button
            className="btn btn-primary"
            style={{ marginTop: '1.25rem' }}
            onClick={() => setCreated(null)}
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Apply for a Loan</h1>
      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="e.g. Ravi Kumar"
              value={fields.name}
              onChange={handleChange}
              autoComplete="name"
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="mobile">Mobile Number *</label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              placeholder="e.g. 9876543210"
              value={fields.mobile}
              onChange={handleChange}
              autoComplete="tel"
            />
            {errors.mobile && <span className="error-msg">{errors.mobile}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="amount">Loan Amount (₹) *</label>
            <input
              id="amount"
              name="amount"
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 50000"
              value={fields.amount}
              onChange={handleChange}
            />
            {errors.amount && <span className="error-msg">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="purpose">Loan Purpose *</label>
            <input
              id="purpose"
              name="purpose"
              type="text"
              placeholder="e.g. Agricultural equipment, Medical expenses"
              value={fields.purpose}
              onChange={handleChange}
            />
            {errors.purpose && <span className="error-msg">{errors.purpose}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="language">Preferred Language *</label>
            <select
              id="language"
              name="language"
              value={fields.language}
              onChange={handleChange}
            >
              <option value="">— Select Language —</option>
              {LANGUAGES.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            {errors.language && <span className="error-msg">{errors.language}</span>}
          </div>

          {apiErr && (
            <p style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '.875rem' }}>
              {apiErr}
            </p>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
