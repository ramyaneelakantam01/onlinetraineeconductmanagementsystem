import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const TraineeForm = () => {
  const { id } = useParams()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  // Course/class proctors are derived from the selected batch — don't let user pick them directly
  const [form, setForm] = useState({ name: '', email: '', phone: '', batchId: '', courseProctorId: '', classProctorId: '', status: 'ACTIVE' })
  const navigate = useNavigate()
  const toast = useToast()
  const [touched, setTouched] = useState({})

  useEffect(() => {
    let mounted = true
    const loadAll = async () => {
      setLoading(true)
      try {
        const bRes = await api.get('/admin/batches/all')

        if (!mounted) return
        if (bRes?.data?.success) {
          const batchList = (bRes.data.data || []).slice().sort((a,b)=> (a.batchId||0) - (b.batchId||0))
          setBatches(batchList)
          // toast.push({ color: 'info', title: 'Batches', message: `Loaded ${batchList.length} batches` })
        }

        if (isEdit) {
          // load trainee for edit via single-entity endpoint
          const tRes = await api.get(`/admin/trainees/${id}`)
          if (!mounted) return
          if (tRes?.data?.success) {
            const found = tRes.data.data
            if (found) {
              setForm({
                name: found.name || '',
                email: found.email || '',
                phone: found.phone || '',
                batchId: found.batchId || (found.batch && found.batch.batchId) || '',
                courseProctorId: found.courseProctorId || (found.courseProctor && found.courseProctor.userId) || '',
                classProctorId: found.classProctorId || (found.classProctor && found.classProctor.userId) || '',
                status: found.status || 'ACTIVE'
              })
              // set selected batch based on trainee's batchId (if present)
              const batchMatch = (bRes?.data?.data || []).find(b => String(b.batchId) === String(found.batchId))
              if (batchMatch) setSelectedBatch(batchMatch)
              toast.push({ color: 'success', title: 'Trainee fetched', message: `${found.name} - ${found.traineeId}` })
            } else {
              const msg = 'Trainee not found'
              setError(msg)
              toast.push({ color: 'warning', title: 'Not found', message: msg })
            }
          } else {
            const msg = tRes?.data?.message || 'Failed to load trainee'
            setError(msg)
            toast.push({ color: 'danger', title: 'Failed', message: msg })
          }
        }
      } catch (err) {
        if (!mounted) return
        const msg = err?.response?.data?.message || err.message
        setError(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadAll()
    return () => { mounted = false }
  }, [id, isEdit, toast])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleBlur = (field) => setTouched({ ...touched, [field]: true })

  // when the batchId in form changes, update course/class proctor ids & selectedBatch
  useEffect(() => {
    if (!form.batchId) return setSelectedBatch(null)
    const b = batches.find(x => String(x.batchId) === String(form.batchId))
    if (b) {
      // auto-fill proctor ids from the selected batch
      setForm(prev => ({ ...prev, courseProctorId: b.courseProctorId ?? '', classProctorId: b.classProctorId ?? '' }))
      setSelectedBatch(b)
    } else {
      setSelectedBatch(null)
    }
  }, [form.batchId, batches])

  // courseProctors and classProctors are loaded from dedicated endpoints

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    // Ensure proctor IDs are present (they are derived from the selected batch).
    if (!form.courseProctorId || !form.classProctorId) {
      const msg = 'Selected batch does not have assigned course/class proctors. Please choose a different batch.'
      setError(msg)
      toast.push({ color: 'danger', title: 'Validation error', message: msg })
      return
    }

    setSaving(true)
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        batchId: Number(form.batchId) || null,
        courseProctorId: form.courseProctorId ? Number(form.courseProctorId) : null,
        classProctorId: form.classProctorId ? Number(form.classProctorId) : null,
        ...(isEdit ? { status: form.status } : {})
      }

      let res
      if (isEdit) res = await api.put(`/admin/trainees/${id}`, payload)
      else res = await api.post('/admin/trainees', payload)

      if (res?.data?.success) {
        toast.push({ color: 'success', title: `Trainee ${isEdit ? 'updated' : 'created'}`, message: "Operation successful" })
        navigate('/admin/trainees')
      }
      else {
        const msg = res?.data?.message || 'Failed to save trainee'
        setError(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setError(msg)
      toast.push({ color: 'danger', title: 'Failed', message: msg })
    } finally {
      setSaving(false)
    }
  }

  // if (loading) return <div className="text-center py-5"><Loader /></div>

  return (
    <div style={{ padding: '0' }}>
      <div className="form-container">
        <div className="form-header">
          <h1 className="form-title">{isEdit ? 'Edit Trainee' : 'Create New Trainee'}</h1>
          <p className="form-description">
            {isEdit ? 'Update trainee information' : 'Add a new trainee'}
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
                  placeholder="e.g., John Doe"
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
                  placeholder="e.g., john@example.com"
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
                  Phone<span className="form-label-required">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={form.phone}
                  onChange={handleChange}
                  onBlur={() => handleBlur('phone')}
                  placeholder="e.g., 9876543210"
                  required
                />
                {touched.phone && form.phone && (
                  <span className="form-success-message">Phone entered</span>
                )}
              </div>

              {/* Batch */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Batch
                  <span className="form-label-required">*</span>
                </label>
                <select
                  name="batchId"
                  className="form-select"
                  value={form.batchId}
                  onChange={handleChange}
                  onBlur={() => handleBlur('batchId')}
                  required
                >
                  <option value="">-- Select batch --</option>
                  {batches.map(b => (
                    <option key={b.batchId} value={b.batchId}>{b.batchName} - {b.course}</option>
                  ))}
                </select>
                {touched.batchId && form.batchId && (
                  <span className="form-success-message">Batch selected</span>
                )}
              </div>
            </div>

            <div className="form-grid two-column">
              {/* Course Proctor (readOnly, auto-filled) */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Course Proctor
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={selectedBatch?.courseProctorName || ''}
                  readOnly
                  placeholder="Assigned via selected batch"
                />
              </div>

              {/* Class Proctor (readOnly, auto-filled) */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Class Proctor
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={selectedBatch?.classProctorName || ''}
                  readOnly
                  placeholder="Assigned via selected batch"
                />
              </div>
            </div>

            {isEdit && (
              <div className="form-grid two-column">
                <div className="form-group-wrapper">
                  <label className="form-label">
                    Status
                    <span className="form-label-required">*</span>
                  </label>
                  <select
                    name="status"
                    className="form-select"
                    value={form.status}
                    onChange={handleChange}
                    onBlur={() => handleBlur('status')}
                    required
                  >
                    <option>ACTIVE</option>
                    <option>INACTIVE</option>
                  </select>
                  {touched.status && form.status && (
                    <span className="form-success-message">Status selected</span>
                  )}
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="form-button form-button-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : (isEdit ? 'Update Trainee' : 'Create Trainee')}
              </button>
              <button
                type="button"
                className="form-button form-button-secondary"
                onClick={() => navigate('/admin/trainees')}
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

export default TraineeForm
