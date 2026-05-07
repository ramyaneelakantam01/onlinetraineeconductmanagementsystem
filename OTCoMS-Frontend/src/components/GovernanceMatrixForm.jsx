import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const GovernanceMatrixForm = () => {
  const { id } = useParams()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ categoryId: '', repeatedCount: 1, penaltyType: '', memo: '', showcause: '', counselling: '' })
  const [categories, setCategories] = useState([])
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => setTouched(prev => ({ ...prev, [field]: true }))

  useEffect(() => {
    let mounted = true
    const fetchCategories = async () => {
      setLoading(true)
      try {
        const res = await api.get('/infraction-categories')
        if (!mounted) return
        if (res?.data?.success) setCategories(res.data.data || [])
        else { const msg = res?.data?.message || 'Failed to fetch categories'; setError(msg); toast.push({ color: 'danger', title: 'Fetch failed', message: msg }) }
      } catch (err) {
        if (!mounted) return
        const msg = err?.response?.data?.message || err.message
        setError(msg)
      } finally { if (mounted) setLoading(false) }
    }
    fetchCategories()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!isEdit) return
    let mounted = true
    const fetchEntry = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/admin/governance-matrix/${id}`)
        if (!mounted) return
        if (res?.data?.success) {
          const d = res.data.data
          toast.push({ color: 'success', title: 'Rule fetched', message: `Rule ${d.matrixId} fetched` })
          setForm({
            categoryId: d.categoryId || '',
            repeatedCount: d.repeatedCount || 1,
            penaltyType: d.penaltyType || '',
            memo: d.memo || '',
            showcause: d.showcause || '',
            counselling: d.counselling || ''
          })
        } else {
          const msg = res?.data?.message || 'Failed to fetch entry'
          setError(msg)
          toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
        }
      } catch (err) {
        const msg = err?.response?.data?.message || err.message
        setError(msg)
      } finally { if (mounted) setLoading(false) }
    }
    fetchEntry()
    return () => { mounted = false }
  }, [isEdit, id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = {
        categoryId: Number(form.categoryId),
        repeatedCount: Number(form.repeatedCount),
        penaltyType: form.penaltyType || null,
        memo: form.memo || null,
        showcause: form.showcause || null,
        counselling: form.counselling || null
      }
      let res
      if (isEdit) res = await api.put(`/admin/governance-matrix/${id}`, payload)
      else res = await api.post('/admin/governance-matrix', payload)
 
      if (res?.data?.success) {
        toast.push({ color: 'success', title: `Rule ${isEdit ? 'updated' : 'created'}`, message: 'Operation successful' })
        navigate('/admin/governance-matrix')
      } else {
        setError(res?.data?.message || 'Failed to save')
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally { setSaving(false) }
  }

//   if (loading) return <div className="text-center py-5"><Loader /></div>

  return (
    <div className="form-container">
      <div className="form-header">
        <h1 className="form-title">{isEdit ? 'Edit Governance Rule' : 'Create Governance Rule'}</h1>
        <p className="form-description">{isEdit ? 'Update the governance rule' : 'Define a governance rule'}</p>
      </div>
      {error && <div className="form-alert form-alert-danger">{error}</div>}
      {loading ? <div className="text-center py-5"><Loader /></div> :
      <form onSubmit={handleSubmit}>
        <div className="form-grid two-column">
          <div className="form-group-wrapper">
            <label htmlFor="categoryId" className="form-label">Infraction Category <span className="form-label-required">*</span></label>
            <select id="categoryId" name="categoryId" className="form-select" value={form.categoryId} onChange={handleChange} onBlur={() => handleBlur('categoryId')} required>
              <option value="">-- Select category --</option>
              {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
            </select>
            {touched.categoryId && form.categoryId && (
              <span className="form-success-message">Category selected</span>
            )}
          </div>

          <div className="form-group-wrapper">
            <label htmlFor="repeatedCount" className="form-label">Repeated Count <span className="form-label-required">*</span></label>
            <input id="repeatedCount" name="repeatedCount" type="number" min={1} value={form.repeatedCount} onChange={handleChange} onBlur={() => handleBlur('repeatedCount')} required className="form-input" />
            {touched.repeatedCount && form.repeatedCount && (
              <span className="form-success-message">Count set</span>
            )}
          </div>
        </div>

        <div className="form-group-wrapper">
          <label htmlFor="penaltyType" className="form-label">Penalty Type <span className="form-label-required">*</span></label>
          <input id="penaltyType" name="penaltyType" className="form-input" value={form.penaltyType} onChange={handleChange} onBlur={() => handleBlur('penaltyType')} placeholder="e.g. Verbal Warning" required />
          {touched.penaltyType && form.penaltyType && (
            <span className="form-success-message">Penalty type entered</span>
          )}
        </div>

        <div className="form-group-wrapper">
          <label htmlFor="memo" className="form-label">Memo Text</label>
          <textarea id="memo" name="memo" className="form-input" value={form.memo} onChange={handleChange} onBlur={() => handleBlur('memo')} placeholder="Memo Issued (optional)" />
          {touched.memo && form.memo && (
            <span className="form-success-message">Memo entered</span>
          )}
        </div>

        <div className="form-group-wrapper">
          <label htmlFor="showcause" className="form-label">Show Cause Text</label>
          <textarea id="showcause" name="showcause" className="form-input" value={form.showcause} onChange={handleChange} onBlur={() => handleBlur('showcause')} placeholder="Show Cause Issued (optional)" />
          {touched.showcause && form.showcause && (
            <span className="form-success-message">Show cause entered</span>
          )}
        </div>

        <div className="form-group-wrapper">
          <label htmlFor="counselling" className="form-label">Counselling Text</label>
          <textarea id="counselling" name="counselling" className="form-input" value={form.counselling} onChange={handleChange} onBlur={() => handleBlur('counselling')} placeholder="Counselling Scheduled (optional)" />
          {touched.counselling && form.counselling && (
            <span className="form-success-message">Counselling entered</span>
          )}
        </div>

        <div className="form-actions">
          <button className="form-button form-button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : (isEdit ? 'Update Rule' : 'Create Rule')}</button>
          <button className="form-button form-button-secondary" type="button" onClick={() => navigate('/admin/governance-matrix')}>Cancel</button>
        </div>
      </form>
    }
    </div>
  )
}

export default GovernanceMatrixForm
