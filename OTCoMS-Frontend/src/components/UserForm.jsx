import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const AVAILABLE_ROLES = ['ADMIN', 'COURSE_PROCTOR', 'CLASS_PROCTOR']

const UserForm = () => {
  const { id } = useParams()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', roleNames: [], status: 'ACTIVE' })
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const fetchUsersAndLoad = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/admin/users/${id}`)
      console.log('Fetched user for edit:', res)
      if (res?.data?.success) {
        const found = res.data.data
        if (found) {
          setForm({
            name: found.name || '',
            email: found.email || '',
            phone: found.phone || '',
            password: '',
            roleNames: (found.roles || []).map(r => r.roleName || r),
            status: found.status || 'ACTIVE'
          })
          toast.push({ color: 'success', title: 'User fetched', message: `${found.name} - ${found.userId}` })
        } else {
          const msg = 'User not found'
          setError(msg)
          toast.push({ color: 'warning', title: 'Not found', message: msg })
        }
      } else {
        const msg = res?.data?.message || 'Failed to fetch user'
        setError(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setError(msg)
      toast.push({ color: 'danger', title: 'Failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isEdit) fetchUsersAndLoad()
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleBlur = (field) => setTouched({ ...touched, [field]: true })

  const toggleRole = (role) => {
    setForm(prev => {
      const has = prev.roleNames.includes(role)
      return { ...prev, roleNames: has ? prev.roleNames.filter(r => r !== role) : [...prev.roleNames, role] }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        // only send password on create or when provided
        ...(form.password ? { password: form.password } : {}),
        roleNames: form.roleNames,
        status: form.status
      }
      let res
      if (isEdit) res = await api.put(`/admin/users/${id}`, payload)
      else res = await api.post('/admin/users', payload)

      if (res?.data?.success) {
        toast.push({ color: 'success', title: `User ${isEdit ? 'updated' : 'created'}`, message: "Operation successful" })
        navigate('/admin/users')
      } else {
        setError(res?.data?.message || 'Failed to save user')
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ padding: '0' }}>
      <div className="form-container">
        <div className="form-header">
          <h1 className="form-title">{isEdit ? 'Edit User' : 'Create New User'}</h1>
          <p className="form-description">
            {isEdit ? 'Update user information' : 'Add a new user'}
          </p>
        </div>
        {error && <div className="form-alert form-alert-danger">{error}</div>}
        {loading ? (
          <div className="text-center py-5"><Loader /></div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid two-column">
              {/* Name */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Name
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={() => handleBlur('name')}
                  placeholder="e.g., Jane Smith"
                  required
                />
                {touched.name && form.name && (
                  <span className="form-success-message">Name entered</span>
                )}
              </div>

              {/* Email */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Email
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={() => handleBlur('email')}
                  placeholder="e.g., jane@example.com"
                  required
                />
                {touched.email && form.email && (
                  <span className="form-success-message">Email entered</span>
                )}
              </div>
            </div>

            <div className="form-grid two-column">
              {/* Phone */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Phone
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={form.phone}
                  onChange={handleChange}
                  onBlur={() => handleBlur('phone')}
                  placeholder="e.g., 9876543210"
                />
                {touched.phone && form.phone && (
                  <span className="form-success-message">Phone entered</span>
                )}
              </div>

              {/* Password (only on create) */}
              {!isEdit && (
                <div className="form-group-wrapper">
                  <label className="form-label">
                    Password
                    <span className="form-label-required">*</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-input"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={() => handleBlur('password')}
                    placeholder="Enter secure password"
                    required
                  />
                  {touched.password && form.password && (
                    <span className="form-success-message">Password entered</span>
                  )}
                </div>
              )}
            </div>

            {/* Roles */}
            <div className="form-grid">
              <div className="form-group-wrapper">
                <label className="form-label">
                  Roles
                  <span className="form-label-required">*</span>
                </label>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {AVAILABLE_ROLES.map(r => (
                    <label key={r} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 500 }}>
                      <input
                        type="checkbox"
                        checked={form.roleNames.includes(r)}
                        onChange={() => toggleRole(r)}
                        style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                      />
                      {r}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="form-grid">
              <div className="form-group-wrapper">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={handleChange}
                  onBlur={() => handleBlur('status')}
                >
                  <option>ACTIVE</option>
                  <option>INACTIVE</option>
                </select>
                {touched.status && form.status && (
                  <span className="form-success-message">Status selected</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="form-button form-button-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : (isEdit ? 'Update User' : 'Create User')}
              </button>
              <button
                type="button"
                className="form-button form-button-secondary"
                onClick={() => navigate('/admin/users')}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default UserForm
