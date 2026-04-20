import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loader from './Loader'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'
import './Form.css'

const BatchForm = () => {
  const { id } = useParams()
  const isEdit = !!id
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    batchName: '',
    course: '',
    courseProctorId: '',
    classProctorId: '',
    startDate: '',
    endDate: '',
  })
  const navigate = useNavigate()
  const [courseProctors, setCourseProctors] = useState([])
  const [classProctors, setClassProctors] = useState([])
  const toast = useToast()
  const [touched, setTouched] = useState({})

  const fetchBatchAndLoad = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/admin/batches/${id}`)
      if (res?.data?.success) {
        const found = res.data.data || null
        if (found) {
          setForm({
            batchName: found.batchName || '',
            course: found.course || '',
            courseProctorId: found.courseProctorId || '',
            classProctorId: found.classProctorId || '',
            startDate: found.startDate || '',
            endDate: found.endDate || '',
          })
          toast.push({ color: 'success', title: 'Batch fetched', message: `${found.batchName} - ${found.batchId}` })
        } else {
          setError('Batch not found')
        }
      } else {
        setError(res?.data?.message || 'Failed to fetch batch')
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // always load proctors, and load batch when editing
    const fetchProctors = async () => {
      try {
        const [cRes, clRes] = await Promise.all([
          api.get('/admin/users/course-proctors'),
          api.get('/admin/users/class-proctors')
        ])
        if (cRes?.data?.success) {
          const cps = (cRes.data.data || []).slice().sort((a,b)=> (a.userId||0) - (b.userId||0))
          setCourseProctors(cps)
          // toast.push({ color: 'info', title: 'Proctors', message: `Loaded ${cps.length} course proctors` })
        }
        if (clRes?.data?.success) {
          const cls = (clRes.data.data || []).slice().sort((a,b)=> (a.userId||0) - (b.userId||0))
          setClassProctors(cls)
          // toast.push({ color: 'info', title: 'Proctors', message: `Loaded ${cls.length} class proctors` })
        }
      } catch (err) {
        // non-fatal: leave arrays empty
        console.log(err)
      }
    }

    fetchProctors()
    if (isEdit) fetchBatchAndLoad()
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleBlur = (field) => setTouched({ ...touched, [field]: true })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = {
        batchName: form.batchName,
        course: form.course,
        courseProctorId: Number(form.courseProctorId),
        classProctorId: Number(form.classProctorId),
        startDate: form.startDate,
        endDate: form.endDate,
      }
      let res
      if (isEdit) res = await api.put(`/admin/batches/${id}`, payload)
      else res = await api.post('/admin/batches', payload)

      if (res?.data?.success) {
        toast.push({ color: 'success', title: `Batch ${isEdit ? 'updated' : 'created'}`, message: `Operation successful` })
        // redirect back to list
        navigate('/admin/batches')
      } else {
        setError(res?.data?.message || 'Failed to save batch')
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  // if (loading) return <div className="text-center py-5"><Loader /></div>

  return (
    <div style={{ padding: '0' }}>
      <div className="form-container">
        <div className="form-header">
          <h1 className="form-title">{isEdit ? 'Edit Batch' : 'Create New Batch'}</h1>
          <p className="form-description">
            {isEdit ? 'Update batch information' : 'Add a new batch'}
          </p>
        </div>

        {error && (
          <div className="form-alert form-alert-danger">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5"><Loader /></div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid two-column">
              {/* Batch Name */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Batch Name
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  name="batchName"
                  className="form-input"
                  value={form.batchName}
                  onChange={handleChange}
                  onBlur={() => handleBlur('batchName')}
                  placeholder="e.g., Batch Winter 2024"
                  required
                />
                {touched.batchName && form.batchName && (
                  <span className="form-success-message">Batch name entered</span>
                )}
              </div>

              {/* Course */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Course
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="text"
                  name="course"
                  className="form-input"
                  value={form.course}
                  onChange={handleChange}
                  onBlur={() => handleBlur('course')}
                  placeholder="e.g., Java Development"
                  required
                />
                {touched.course && form.course && (
                  <span className="form-success-message">Course entered</span>
                )}
              </div>
            </div>

            <div className="form-grid two-column">
              {/* Course Proctor */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Course Proctor
                  <span className="form-label-required">*</span>
                </label>
                <select
                  name="courseProctorId"
                  className="form-select"
                  value={form.courseProctorId}
                  onChange={handleChange}
                  onBlur={() => handleBlur('courseProctorId')}
                  required
                >
                  <option value="">-- Select course proctor --</option>
                  {courseProctors.map(p => (
                    <option key={p.userId} value={p.userId}>{p.name}</option>
                  ))}
                </select>
                {touched.courseProctorId && form.courseProctorId && (
                  <span className="form-success-message">Course proctor selected</span>
                )}
              </div>

              {/* Class Proctor */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Class Proctor
                  <span className="form-label-required">*</span>
                </label>
                <select
                  name="classProctorId"
                  className="form-select"
                  value={form.classProctorId}
                  onChange={handleChange}
                  onBlur={() => handleBlur('classProctorId')}
                  required
                >
                  <option value="">-- Select class proctor --</option>
                  {classProctors.map(p => (
                    <option key={p.userId} value={p.userId}>{p.name}</option>
                  ))}
                </select>
                {touched.classProctorId && form.classProctorId && (
                  <span className="form-success-message">Class proctor selected</span>
                )}
              </div>
            </div>

            <div className="form-grid two-column">
              {/* Start Date */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  Start Date
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  className="form-input"
                  value={form.startDate}
                  onChange={handleChange}
                  onBlur={() => handleBlur('startDate')}
                  required
                />
                {touched.startDate && form.startDate && (
                  <span className="form-success-message">Start date selected</span>
                )}
              </div>

              {/* End Date */}
              <div className="form-group-wrapper">
                <label className="form-label">
                  End Date
                  <span className="form-label-required">*</span>
                </label>
                <input
                  type="date"
                  name="endDate"
                  className="form-input"
                  value={form.endDate}
                  onChange={handleChange}
                  onBlur={() => handleBlur('endDate')}
                  required
                />
                {touched.endDate && form.endDate && (
                  <span className="form-success-message">End date selected</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="form-button form-button-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : (isEdit ? 'Update Batch' : 'Create Batch')}
              </button>
              <button
                type="button"
                className="form-button form-button-secondary"
                onClick={() => navigate('/admin/batches')}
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

export default BatchForm
