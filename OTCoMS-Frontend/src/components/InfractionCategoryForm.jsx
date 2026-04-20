import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const InfractionCategoryForm = () => {
  const [categoryName, setCategoryName] = useState('')
  const [description, setDescription] = useState('')
  const [typeId, setTypeId] = useState('')
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => setTouched({ ...touched, [field]: true })

  useEffect(() => {
    let mounted = true
    const fetchTypes = async () => {
      setLoading(true)
      try {
        const res = await api.get('/infraction-types')
        if (!mounted) return
        if (res?.data?.success) {
          const list = (res.data.data || []).slice().sort((a,b)=> (a.typeId||0) - (b.typeId||0))
          setTypes(list)
        }
        else {
          const msg = res?.data?.message || 'Failed to fetch types'
          setError(msg)
          toast.push({ color: 'danger', title: 'Failed', message: msg })
        }
      } catch (err) {
        if (!mounted) return
        const msg = err?.response?.data?.message || err.message
        setError(msg)
        toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchTypes()
    return () => { mounted = false }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const res = await api.post('/infraction-categories', { categoryName, description, typeId: Number(typeId) })
      if (res?.data?.success) {
        toast.push({ color: 'success', title: 'Category created', message: 'Operation successful' })
        navigate('/admin/infraction-categories')
      }
      else {
        const msg = res?.data?.message || 'Failed to create category'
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
          <h1 className="form-title">Create Infraction Category</h1>
          <p className="form-description">Add a new infraction category</p>
        </div>
        {error && <div className="form-alert form-alert-danger">{error}</div>}
        {loading ? (
          <div className="text-center py-5"><Loader /></div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid two-column">
              {/* Category Name */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Category Name
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  name="categoryName"
                  className="form-input"
                  value={categoryName}
                  onChange={e => setCategoryName(e.target.value)}
                  onBlur={() => handleBlur('categoryName')}
                  placeholder="e.g., Misconduct"
                  required
                />
                {touched.categoryName && categoryName && (
                  <span className="form-success-message">Category name entered</span>
                )}
              </div>

              {/* Infraction Type */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Infraction Type
                  <span className="form-label-required">*</span>
                </label>
                <select
                  name="typeId"
                  className="form-select"
                  value={typeId}
                  onChange={e => setTypeId(e.target.value)}
                  onBlur={() => handleBlur('typeId')}
                  required
                >
                  <option value="">-- Select type --</option>
                  {types.map(t => (
                    <option key={t.typeId} value={t.typeId}>{t.typeName}</option>
                  ))}
                </select>
                {touched.typeId && typeId && (
                  <span className="form-success-message">Type selected</span>
                )}
              </div>
            </div>

            <div className="form-grid">
              {/* Description */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Description
                  <span className="form-label-required">*</span>
                </label>
                <textarea
                  name="description"
                  className="form-input"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  onBlur={() => handleBlur('description')}
                  placeholder="Describe this infraction category..."
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  required
                />
                {touched.description && description && (
                  <span className="form-success-message">Description entered</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="form-button form-button-primary"
                disabled={saving}
              >
                {saving ? 'Creating...' : 'Create Category'}
              </button>
              <button
                type="button"
                className="form-button form-button-secondary"
                onClick={() => navigate('/admin/infraction-categories')}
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

export default InfractionCategoryForm
