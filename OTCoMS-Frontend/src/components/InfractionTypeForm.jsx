import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const InfractionTypeForm = () => {
  const [typeName, setTypeName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => setTouched({ ...touched, [field]: true })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const res = await api.post('/infraction-types', { typeName })
      if (res?.data?.success) {
        toast.push({ color: 'success', title: 'Infraction type created', message: 'Operation successful' })
        navigate('/admin/infraction-types')
      }
      else {
        const msg = res?.data?.message || 'Failed to create type'
        setError(msg)
        toast.push({ color: 'danger', title: 'Create failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setError(msg)
      toast.push({ color: 'danger', title: 'Create failed', message: msg })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ padding: '0' }}>
      <div className="form-container">
        <div className="form-header">
          <h1 className="form-title">Create Infraction Type</h1>
          <p className="form-description">Add a new infraction type</p>
        </div>
        {error && <div className="form-alert form-alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group-wrapper">
              <label className="form-label">
                Type Name
                <span className="form-label-required">*</span>
              </label>
              <input
                type="text"
                name="typeName"
                className="form-input"
                value={typeName}
                onChange={e => setTypeName(e.target.value)}
                onBlur={() => handleBlur('typeName')}
                placeholder="e.g., Attendance Violation"
                required
              />
              {touched.typeName && typeName && (
                <span className="form-success-message">Type name entered</span>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="form-button form-button-primary"
              disabled={saving}
            >
              {saving ? 'Creating...' : 'Create Type'}
            </button>
            <button
              type="button"
              className="form-button form-button-secondary"
              onClick={() => navigate('/admin/infraction-types')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InfractionTypeForm
