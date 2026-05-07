import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import { useSelector } from 'react-redux'
import './Form.css'

const InfractionForm = () => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [categories, setCategories] = useState([])
  const [trainees, setTrainees] = useState([])
  const [selectedTrainee, setSelectedTrainee] = useState(null)
  const [form, setForm] = useState({ traineeId: '', categoryId: '', remarks: '', incidentTime: '' })
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const handleBlur = (field) => setTouched(prev => ({ ...prev, [field]: true }))

  const user = useSelector((state) => state.auth.user)
  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      try {
        const [cRes, tRes] = await Promise.all([
          api.get('/infraction-categories'),
          api.get('/admin/trainees/all')
        ])

        if (!mounted) return
        // categories response
        if (cRes?.data?.success) {
          const cats = (cRes.data.data || []).slice().sort((a,b)=> (a.categoryId||0) - (b.categoryId||0))
          setCategories(cats)
        }

        // trainees response - filter down to only those assigned to the current user as class proctor
        if (tRes?.data?.success) {
          let trs = (tRes.data.data || []).slice().sort((a,b)=> (a.traineeId||0) - (b.traineeId||0))
          const userId = user?.userId ?? user?.id ?? null
          if (userId != null) {
            trs = trs.filter(t => Number(t.classProctorId) === Number(userId))
          }
          setTrainees(trs)
          // auto-select if only one trainee is available
          if (mounted && trs.length === 1) {
            const only = trs[0]
            setForm(prev => ({ ...prev, traineeId: String(only.traineeId) }))
            setSelectedTrainee(only)
          }
        }
      } catch (err) {
        if (!mounted) return
        const msg = err?.response?.data?.message || err.message
        setError(msg)
        toast.push({ color: 'danger', title: 'Load failed', message: msg })
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user, toast])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (name === 'traineeId') {
      const t = trainees.find(x => String(x.traineeId) === String(value))
      setSelectedTrainee(t || null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      let incident = form.incidentTime
      if (incident) {
        const iso = new Date(incident).toISOString()
        incident = iso
      }

      const payload = {
        traineeId: Number(form.traineeId),
        categoryId: Number(form.categoryId),
        remarks: form.remarks,
        incidentTime: incident
      }

      const res = await api.post('/infractions', payload)
      if (res?.data?.success) {
        toast.push({ color: 'success', title: 'Infraction recorded', message: 'Operation successful' })
        navigate('/infractions/my')
      } else {
        const msg = res?.data?.message || 'Failed to record infraction'
        setError(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setError(msg)
      toast.push({ color: 'danger', title: 'Error', message: msg })
    } finally {
      setSaving(false)
    }
  }

  // if (loading) return <div className="text-center py-5"><Loader /></div>

  return (
    <div className="form-container">
      <div className="form-header">
        <h1 className="form-title">Record Infraction</h1>
        <p className="form-description">Report an infraction for a trainee</p>
      </div>
      {error && <div className="form-alert form-alert-danger">{error}</div>}
      {loading ? <div className="text-center py-5"><Loader /></div> :
      <form onSubmit={handleSubmit}>
        <div className="form-grid two-column">
          <div className="form-group-wrapper">
            <label htmlFor="traineeId" className="form-label">Trainee <span className="form-label-required">*</span></label>
            <select id="traineeId" name="traineeId" className="form-select" value={form.traineeId} onChange={handleChange} onBlur={() => handleBlur('traineeId')} required>
              <option value="">-- Select trainee --</option>
              {trainees.map(t => (
                <option key={t.traineeId} value={t.traineeId}>{t.name}</option>
              ))}
            </select>
            {touched.traineeId && form.traineeId && (
              <span className="form-success-message">Trainee selected</span>
            )}
          </div>

          <div className="form-group-wrapper">
            <label htmlFor="categoryId" className="form-label">Category <span className="form-label-required">*</span></label>
            <select id="categoryId" name="categoryId" className="form-select" value={form.categoryId} onChange={handleChange} onBlur={() => handleBlur('categoryId')} required>
              <option value="">-- Select category --</option>
              {categories.map(c => (
                <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
              ))}
            </select>
            {touched.categoryId && form.categoryId && (
              <span className="form-success-message">Category selected</span>
            )}
          </div>
        </div>

        {selectedTrainee && (
          <div className="mb-3 p-2 border rounded bg-white text-success text-start">
            <div><strong>ID:</strong> {selectedTrainee.traineeId}</div>
            <div><strong>Email:</strong> {selectedTrainee.email}</div>
            <div><strong>Batch:</strong> {selectedTrainee.batchName}</div>
          </div>
        )}

        <div className="form-group-wrapper">
          <label htmlFor="incidentTime" className="form-label">Incident Time <span className="form-label-required">*</span></label>
          <input id="incidentTime" name="incidentTime" type="datetime-local" value={form.incidentTime} onChange={handleChange} onBlur={() => handleBlur('incidentTime')} className="form-input" required />
          {touched.incidentTime && form.incidentTime && (
            <span className="form-success-message">Incident time set</span>
          )}
        </div>

        <div className="form-group-wrapper">
          <label htmlFor="remarks" className="form-label">Description <span className="form-label-required">*</span></label>
          <textarea id="remarks" name="remarks" className="form-input" value={form.remarks} onChange={handleChange} onBlur={() => handleBlur('remarks')} required />
          {touched.remarks && form.remarks && (
            <span className="form-success-message">Remarks entered</span>
          )}
        </div>

        <div className="form-actions">
          <button className="form-button form-button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Record Infraction'}</button>
          <button className="form-button form-button-secondary" type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    }
    </div>
  )
}

export default InfractionForm