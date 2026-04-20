import React, { useEffect, useState } from 'react'
import { Table, Alert, Button, ButtonGroup, Modal, ModalHeader, ModalBody, ModalFooter, Badge, Form, FormGroup, Label, Input, Card, CardBody, CardHeader, Row, Col } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const PenaltyRegister = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeFilter, setActiveFilter] = useState('penalties') // 'penalties' | 'memos' | 'showCause' | 'counselling'
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState(null) // 'memo' | 'showCause' | 'counselling'
  const [modalData, setModalData] = useState(null) // the whole penalty object
  const [modalSubMode, setModalSubMode] = useState(null) // null | 'schedule' | 'complete'
  const [modalAlert, setModalAlert] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [courseProctors, setCourseProctors] = useState([])
  const [scheduleForm, setScheduleForm] = useState({ conductedById: '', sessionDate: '' })
  const [completeNotes, setCompleteNotes] = useState('')
  const toast = useToast()

  const formatDate = (iso) => {
    if (!iso) return '-'
    try {
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return iso
      return d.toLocaleString()
    } catch (e) {
      console.log(e)
      return iso
    }
  }

  const renderValue = (v) => (v === null || v === undefined || v === '' ? '-' : v)

  const renderImportant = (v) => (
    <span className="fw-semibold text-primary">{renderValue(v)}</span>
  )

  const getStatusColor = (s) => {
    if (!s) return 'secondary'
    const st = String(s).toUpperCase()
    if (st === 'ISSUED') return 'warning'
    if (st === 'CLOSED' || st === 'RESOLVED' || st === 'COMPLETED') return 'success'
    if (st === 'PENDING' || st === 'OPEN') return 'info'
    if (st === 'REJECTED' || st === 'DECLINED') return 'danger'
    return 'secondary'
  }

  const fetchPenalties = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/penalties')
      if (res?.data?.success) {
        const list = (res.data.data || []).slice().sort((a,b)=> (a.penaltyId||0) - (b.penaltyId||0))
        setList(list)
        toast.push({ color: 'info', title: 'Penalties fetched', message: `Found ${list.length} records` })
      }
      else {
        const msg = res?.data?.message || 'Failed to fetch penalties'
        setError(msg)
        toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setError(msg)
      toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPenalties() }, [])

  useEffect(() => {
    const fetchProctors = async () => {
      try {
        const res = await api.get('/admin/users/course-proctors')
        if (res?.data?.success) setCourseProctors((res.data.data||[]).slice().sort((a,b)=> (a.userId||0)-(b.userId||0)))
      } catch (e) { 
        console.log(e) }
    }
    fetchProctors()
  }, [])

  // render header + controls while loading; place loader in content area instead of early returning

  // partition into sections
  const memos = list.filter(p => p.memo)
  const showCauses = list.filter(p => p.showCause)
  const counselings = list.filter(p => p.counselling)
  const penaltiesOnly = list.filter(p => !p.memo && !p.showCause && !p.counselling)

    const renderPenaltiesTable = (rows) => (
      <Table responsive bordered hover className="penalty-table" style={{borderRadius: '12px', overflow: 'hidden'}}>
        <thead>
          <tr>
            <th>PID</th>
            <th>Penalty Type</th>
            <th>TID</th>
            <th>Trainee</th>
            <th>Category</th>
            <th>Infraction</th>
            <th>Incident Time</th>
            <th>Penalty Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.penaltyId}>
              <td>{r.penaltyId}</td>
              <td>{renderImportant(r.penaltyType)}</td>
              <td>{renderValue(r.traineeId)}</td>
              <td>{renderImportant(r.traineeName)}</td>
              <td>{renderImportant(r.categoryName)}</td>
              <td>{renderImportant(r.infractionRemarks)}</td>
              <td>{formatDate(r.infractionCreated)}</td>
              <td><Badge color={getStatusColor(r.status)}>{renderValue(r.status)}</Badge></td>
              <td>
                <Button size="sm" color="primary" onClick={() => openModal('penalty', r)}><i className="bi bi-eye me-1"></i> View</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    )

    const renderMemosTable = (rows) => (
      <Table responsive bordered hover className="penalty-table" style={{borderRadius: '12px', overflow: 'hidden'}}>
        <thead>
          <tr>
            <th>MID</th>
            <th>PID</th>
            <th>TID</th>
            <th>Trainee</th>
            <th>Subject</th>
            <th>Issue Date</th>
            <th>Read</th>
            <th>Read Time</th>
            <th>Penalty Status</th>
            <th>Memo Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.penaltyId}>
              <td>{r.memo?.memoId}</td>
              <td>{r.penaltyId}</td>
              <td>{r.traineeId}</td>
              <td>{r.traineeName}</td>
              <td>{renderImportant(r.memo?.subject)}</td>
              <td>{formatDate(r.memo?.issueDate)}</td>
              <td>{r.memo?.read === null || r.memo?.read === undefined ? '-' : (r.memo?.read ? 'Yes' : 'No')}</td>
              <td>{formatDate(r.memo?.readTime)}</td>
              <td><Badge color={getStatusColor(r.status)}>{renderValue(r.status)}</Badge></td>
              <td><Badge color={getStatusColor(r.memo?.status)}>{renderValue(r.memo?.status)}</Badge></td>
              <td>
                <Button size="sm" color="primary" onClick={() => openModal('memo', r)}><i className="bi bi-eye me-1"></i> View</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    )

    const renderShowCauseTable = (rows) => (
      <Table responsive bordered hover className="penalty-table" style={{borderRadius: '12px', overflow: 'hidden'}}>
        <thead>
          <tr>
            <th>SCID</th>
            <th>PID</th>
            <th>TID</th>
            <th>Trainee</th>
            {/* <th>Issued By</th> */}
            <th>Subject</th>
            <th>Issue Date</th>
            <th>Response</th>
            <th>Response Date</th>
            <th>Penalty Status</th>
            <th>Show Cause Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.penaltyId}>
              <td>{r.showCause?.scId}</td>
              <td>{r.penaltyId}</td>
              <td>{r.traineeId}</td>
              <td>{r.traineeName}</td>
              {/* <td>{r.showCause?.issuedById}</td> */}
              <td>{renderImportant(r.showCause?.subject)}</td>
              <td>{formatDate(r.showCause?.issueDate)}</td>
              <td>{renderValue(r.showCause?.responseText)}</td>
              <td>{formatDate(r.showCause?.responseDate)}</td>
              <td><Badge color={getStatusColor(r.status)}>{renderValue(r.status)}</Badge></td>
              <td><Badge color={getStatusColor(r.showCause?.status)}>{renderValue(r.showCause?.status)}</Badge></td>
              <td>
                <Button size="sm" color="primary" onClick={() => openModal('showCause', r)}><i className="bi bi-eye me-1"></i> View</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    )

    const renderCounsellingTable = (rows) => (
      <Table responsive bordered hover className="penalty-table" style={{borderRadius: '12px', overflow: 'hidden'}}>
        <thead>
          <tr>
            <th>CID</th>
            <th>PID</th>
            <th>TID</th>
            <th>Trainee</th>
            <th>Conducted By</th>
            <th>Session Date</th>
            <th>Session Notes</th>
            <th>Penalty Status</th>
            <th>Counselling Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.penaltyId}>
              <td>{r.counselling?.counsellingId}</td>
              <td>{r.penaltyId}</td>
              <td>{r.traineeId}</td>
              <td>{r.traineeName}</td>
              <td>{renderValue(r.counselling?.conductedByName)} - {r.counselling?.conductedById}</td>
              <td>{formatDate(r.counselling?.sessionDate)}</td>
              <td>{renderValue(r.counselling?.sessionNotes)}</td>
              <td><Badge color={getStatusColor(r.status)}>{renderValue(r.status)}</Badge></td>
              <td><Badge color={getStatusColor(r.counselling?.status)}>{renderValue(r.counselling?.status)}</Badge></td>
              <td>
                <Button size="sm" color="primary" onClick={() => openModal('counselling', r)}><i className="bi bi-eye me-1"></i> View</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    )

  const openModal = (type, penalty) => {
    setModalType(type)
    setModalData(penalty)
    setModalOpen(true)
    setModalSubMode(null)
    setModalAlert(null)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalType(null)
    setModalData(null)
  }

  const handleScheduleCounselling = async () => {
    if (!modalData?.counselling?.counsellingId) {
      setModalAlert('Missing counselling id')
      toast.push({ color: 'warning', title: 'Invalid', message: 'Missing counselling id' })
      return
    }
    setSubmitting(true)
    setModalAlert(null)
    try {
      const payload = {
        counsellingId: modalData.counselling.counsellingId,
        conductedById: Number(scheduleForm.conductedById),
        sessionDate: new Date(scheduleForm.sessionDate).toISOString()
      }
      const res = await api.post('/course-proctor/counselling/schedule', payload)
      if (res?.data?.success) {
        const updated = res.data.data
        setList(prev => prev.map(item => item.penaltyId === modalData.penaltyId ? { ...item, counselling: updated } : item))
        setModalData(prev => ({ ...prev, counselling: updated }))
        setModalAlert('Counselling scheduled')
        toast.push({ color: 'success', title: 'Scheduled', message: 'Counselling scheduled' })
        setModalSubMode(null)
      } else {
        const msg = res?.data?.message || 'Failed to schedule counselling'
        setModalAlert(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message
      setModalAlert(msg)
      toast.push({ color: 'danger', title: 'Failed', message: msg })
    } finally {
      setSubmitting(false)
    }
  }

  const handleCompleteCounselling = async () => {
    if (!modalData?.counselling?.counsellingId) {
      setModalAlert('Missing counselling id')
      toast.push({ color: 'warning', title: 'Invalid', message: 'Missing counselling id' })
      return
    }
    setSubmitting(true)
    setModalAlert(null)
    try {
      const payload = {
        counsellingId: modalData.counselling.counsellingId,
        sessionNotes: completeNotes
      }
      const res = await api.post('/course-proctor/counselling/complete', payload)
      if (res?.data?.success) {
        const updated = res.data.data
        setList(prev => prev.map(item => item.penaltyId === modalData.penaltyId ? { ...item, counselling: updated } : item))
        setModalData(prev => ({ ...prev, counselling: updated }))
        setModalAlert('Counselling completed')
        toast.push({ color: 'success', title: 'Completed', message: 'Counselling completed' })
        setModalSubMode(null)
        // if counselling itself is completed, mark the parent penalty as COMPLETED
        try {
          if (updated.status && String(updated.status).toUpperCase() === 'COMPLETED') {
            const penPayload = { penaltyId: modalData.penaltyId, status: 'COMPLETED' }
            const penRes = await api.post('/penalties/status', penPayload)
            if (penRes?.data?.success) {
              const penUpdated = penRes.data.data
              // merge penalty-level fields into list and modal
              setList(prev => prev.map(item => item.penaltyId === penUpdated.penaltyId ? { ...item, ...penUpdated } : item))
              setModalData(prev => ({ ...prev, ...penUpdated }))
              setModalAlert('Counselling completed, Penalty marked as COMPLETED')
              toast.push({ color: 'success', title: 'Completed', message: 'Counselling and penalty marked completed' })
            }
          }
        } catch (e) {
          console.log(e)
          // non-fatal: show info but keep counselling updated
            {
            const msg = modalAlert ? modalAlert + ' (failed to update penalty status)' : 'Counselling completed (failed to update penalty status)'
            setModalAlert(msg)
            toast.push({ color: 'warning', title: 'Partial success', message: msg })
          }
        }
      } else {
            {
            const msg = res?.data?.message || 'Failed to complete counselling'
            setModalAlert(msg)
            toast.push({ color: 'danger', title: 'Failed', message: msg })
          }
      }
    } catch (err) {
      {
        const msg = err?.response?.data?.message || err.message
        setModalAlert(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkCompleted = async () => {
    if (!modalData?.penaltyId) {
      setModalAlert('Missing penalty id')
      toast.push({ color: 'warning', title: 'Invalid', message: 'Missing penalty id' })
      return
    }
    setSubmitting(true)
    setModalAlert(null)
    try {
      const payload = {
        penaltyId: modalData.penaltyId,
        status: 'COMPLETED'
      }
      const res = await api.post('/penalties/status', payload)
      if (res?.data?.success) {
        const updated = res.data.data
        // update the list entry by merging returned penalty-level fields
        setList(prev => prev.map(item => item.penaltyId === updated.penaltyId ? { ...item, ...updated } : item))
        setModalData(prev => ({ ...prev, ...updated }))
        setModalAlert('Penalty status updated')
        toast.push({ color: 'success', title: 'Updated', message: 'Penalty status updated' })
      } else {
        {
          const msg = res?.data?.message || 'Failed to update penalty status'
          setModalAlert(msg)
          toast.push({ color: 'danger', title: 'Failed', message: msg })
        }
      }
    } catch (err) {
      {
        const msg = err?.response?.data?.message || err.message
        setModalAlert(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkCompletedShowCause = async () => {
    if (!modalData?.penaltyId) {
      setModalAlert('Missing penalty id')
      return
    }
    setSubmitting(true)
    setModalAlert(null)
    try {
      const payload = {
        penaltyId: modalData.penaltyId,
        status: 'COMPLETED'
      }
      const res = await api.post('/penalties/status', payload)
      if (res?.data?.success) {
        const updated = res.data.data
        setList(prev => prev.map(item => item.penaltyId === updated.penaltyId ? { ...item, ...updated } : item))
        setModalData(prev => ({ ...prev, ...updated }))
        setModalAlert('Penalty status updated')
        toast.push({ color: 'success', title: 'Updated', message: 'Penalty status updated' })
      } else {
        setModalAlert(res?.data?.message || 'Failed to update penalty status')
      }
    } catch (err) {
      setModalAlert(err?.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDirectMarkCompleted = async (penaltyId) => {
    if (!penaltyId) return
    setSubmitting(true)
    setModalAlert(null)
    try {
      const payload = { penaltyId, status: 'COMPLETED' }
      // use the course-proctor endpoint for marking penalty status
      const res = await api.post('/penalties/status', payload)
      if (res?.data?.success) {
        const updated = res.data.data
        setList(prev => prev.map(item => item.penaltyId === updated.penaltyId ? { ...item, ...updated } : item))
        // if modal is open for this penalty, update it too
        setModalData(prev => prev && prev.penaltyId === updated.penaltyId ? ({ ...prev, ...updated }) : prev)
        setModalAlert('Penalty status updated')
      } else {
        setModalAlert(res?.data?.message || 'Failed to update penalty status')
      }
    } catch (err) {
      setModalAlert(err?.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const renderModalContent = () => {
    if (!modalData) return null
    const p = modalData
    return (
      <div>
        {modalAlert && <Alert color="info" className="mb-3">{modalAlert}</Alert>}
        <Row className="mb-3 align-items-stretch gap-3 gap-lg-0">
          <Col lg={6}>
            <Card className="shadow-sm h-100">
              <CardHeader style={{background: 'linear-gradient(135deg, #2563eb 0%, #5192fa 100%)', color: '#ffffff'}}>
                <i className="fas fa-info-circle me-2"></i>Penalty Details
              </CardHeader>
              <CardBody>
                <p><strong>Penalty ID:</strong> {renderValue(p.penaltyId)}</p>
                <p><strong>Penalty Type:</strong> {renderImportant(p.penaltyType)}</p>
                <p><strong>Status:</strong> <Badge color={getStatusColor(p.status)}>{renderValue(p.status)}</Badge></p>
                <p><strong>Remarks:</strong> {renderValue(p.remarks)}</p>
                <p><strong>Created on:</strong> {formatDate(p.createdTime)}</p>
                <p><strong>Closed on:</strong> {p.closedTime ? formatDate(p.closedTime) : '-'}</p>
              </CardBody>
            </Card>
          </Col>
          <Col lg={6}>
            <Card className="shadow-sm h-100">
              <CardHeader style={{background: 'linear-gradient(135deg, #2563eb 0%, #5192fa 100%)', color: '#ffffff'}}>
                <i className="fas fa-user me-2"></i>Trainee Information
              </CardHeader>
              <CardBody>
                <p><strong>Trainee ID:</strong> {renderValue(p.traineeId)}</p>
                <p><strong>Trainee:</strong> {renderImportant(p.traineeName)}</p>
                <p><strong>Email:</strong> {renderValue(p.traineeEmail)}</p>
                <p><strong>Phone:</strong> {renderValue(p.traineePhone)}</p>
              </CardBody>
            </Card>
          </Col>
        </Row>
        <Card className="mb-3 shadow-sm">
          <CardHeader style={{background: 'linear-gradient(135deg, #f59e0b 0%, #fcd34d 100%)', color: '#ffffff'}}>
            <i className="fas fa-exclamation-triangle me-2"></i>Infraction Details
          </CardHeader>
          <CardBody>
            <p><strong>Infraction ID:</strong> {renderValue(p.infractionId)}</p>
            <p><strong>Infraction Remarks:</strong> {renderImportant(p.infractionRemarks)}</p>
            <p><strong>Category:</strong> {renderImportant(p.categoryName)}</p>
            <p><strong>Type:</strong> {renderImportant(p.typeName)}</p>
            <p><strong>Incident Time:</strong> {formatDate(p.incidentTime)}</p>
            <p><strong>Infraction Created on:</strong> {formatDate(p.infractionCreated)}</p>
          </CardBody>
        </Card>
        {modalType === 'memo' && (() => {
          const m = p.memo || {}
          return (
            <Card className="mb-3 shadow-sm">
              <CardHeader style={{background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)', color: '#ffffff'}}>
                <i className="fas fa-envelope me-2"></i>Memo Details
              </CardHeader>
              <CardBody>
                <p><strong>Memo ID:</strong> {renderValue(m.memoId)}</p>
                <p><strong>Subject:</strong> {renderImportant(m.subject)}</p>
                <p><strong>Status:</strong> <Badge color={getStatusColor(m.status)}>{renderValue(m.status)}</Badge></p>
                <p><strong>Read:</strong> {m.read === null || m.read === undefined ? '-' : (m.read ? 'Yes' : 'No')}</p>
                <p><strong>Read Time:</strong> {m.readTime ? formatDate(m.readTime) : '-'}</p>
                <p><strong>Issue Date:</strong> {formatDate(m.issueDate)}</p>
                <div className="mt-3">
                  {String(m.status).toUpperCase() === 'ACKNOWLEDGED' && (m.read === true) && String(p.status).toUpperCase() !== 'COMPLETED' && (
                    <Button color="success" onClick={async () => { await handleMarkCompleted(); }} disabled={submitting}>{submitting ? 'Processing...' : 'Mark Completed'}</Button>
                  )}
                  {String(m.status).toUpperCase() === 'ACKNOWLEDGED' && (m.read !== true) && (
                    <small className="text-muted">Memo must be marked read before completing the penalty.</small>
                  )}
                  {String(p.status).toUpperCase() === 'COMPLETED' && (
                    <small className="text-success">Penalty is completed.</small>
                  )}
                </div>
              </CardBody>
            </Card>
          )
        })()}
        {modalType === 'showCause' && (() => {
          const s = p.showCause || {}
          return (
            <Card className="mb-3 shadow-sm">
              <CardHeader style={{background: 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)', color: '#ffffff'}}>
                <i className="fas fa-question-circle me-2"></i>Show Cause Details
              </CardHeader>
              <CardBody>
                <p><strong>SC ID:</strong> {renderValue(s.scId)}</p>
                <p><strong>Subject:</strong> {renderImportant(s.subject)}</p>
                <p><strong>Issue Date:</strong> {formatDate(s.issueDate)}</p>
                <p><strong>Response:</strong> {renderValue(s.responseText)}</p>
                <p><strong>Response Date:</strong> {s.responseDate ? formatDate(s.responseDate) : '-'}</p>
                <p><strong>Status:</strong> <Badge color={getStatusColor(s.status)}>{renderValue(s.status)}</Badge></p>
                <div className="mt-3">
                  {s.responseText && s.responseDate && String(p.status).toUpperCase() !== 'COMPLETED' && (
                    <Button color="success" onClick={async () => { await handleMarkCompletedShowCause(); }} disabled={submitting}>{submitting ? 'Processing...' : 'Mark Completed'}</Button>
                  )}
                  {String(p.status).toUpperCase() === 'COMPLETED' && (
                    <small className="text-success">Penalty is completed.</small>
                  )}
                  {(!(s.responseText && s.responseDate)) && (
                    <small className="text-muted">Provide response and response date to enable completion.</small>
                  )}
                </div>
              </CardBody>
            </Card>
          )
        })()}
        {modalType === 'penalty' && (
          <Card className="mb-3 shadow-sm">
            <CardBody>
              <div className="mt-3">
                {String(p.status).toUpperCase() === 'ISSUED' && (
                  <Button color="success" onClick={async ()=> { await handleDirectMarkCompleted(p.penaltyId) }} disabled={submitting}>{submitting ? 'Processing...' : 'Mark Completed'}</Button>
                )}
                {String(p.status).toUpperCase() === 'COMPLETED' && (
                  <small className="text-success">Penalty is completed.</small>
                )}
              </div>
            </CardBody>
          </Card>
        )}
        {modalType === 'counselling' && (() => {
          const c = p.counselling || {}
          if (modalSubMode === 'schedule') {
            return (
              <Card className="mb-3 shadow-sm">
                <CardHeader style={{background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', color: '#ffffff'}}>
                  <i className="fas fa-calendar-plus me-2"></i>Schedule Counselling
                </CardHeader>
                <CardBody>
                  {modalAlert && <Alert color="info" className="mb-3">{modalAlert}</Alert>}
                  <Form onSubmit={async (e) => { e.preventDefault(); await handleScheduleCounselling() }}>
                    <FormGroup>
                      <Label for="conductedById">Conducted By</Label>
                      <Input id="conductedById" type="select" value={scheduleForm.conductedById} onChange={e=>setScheduleForm({...scheduleForm, conductedById: e.target.value})} required>
                        <option value="">-- select --</option>
                        {courseProctors.map(cp => <option key={cp.userId} value={cp.userId}>{cp.name} ({cp.userId})</option>)}
                      </Input>
                    </FormGroup>
                    <FormGroup>
                      <Label for="sessionDate">Session Date</Label>
                      <Input id="sessionDate" type="datetime-local" value={scheduleForm.sessionDate} onChange={e=>setScheduleForm({...scheduleForm, sessionDate: e.target.value})} required />
                    </FormGroup>
                    <div className="d-flex gap-2">
                      <Button color="primary" type="submit" disabled={submitting}>{submitting ? 'Scheduling...' : 'Schedule'}</Button>
                      <Button color="secondary" type="button" onClick={()=>{ setModalSubMode(null); setModalAlert(null) }}>Cancel</Button>
                    </div>
                  </Form>
                </CardBody>
              </Card>
            )
          }
          if (modalSubMode === 'complete') {
            return (
              <Card className="mb-3 shadow-sm">
                <CardHeader style={{background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', color: '#ffffff'}}>
                  <i className="fas fa-check-circle me-2"></i>Complete Counselling
                </CardHeader>
                <CardBody>
                  {modalAlert && <Alert color="info" className="mb-3">{modalAlert}</Alert>}
                  <Form onSubmit={async (e) => { e.preventDefault(); await handleCompleteCounselling() }}>
                    <FormGroup>
                      <Label for="sessionNotes">Session Notes</Label>
                      <Input id="sessionNotes" type="textarea" value={completeNotes} onChange={e=>setCompleteNotes(e.target.value)} required />
                    </FormGroup>
                    <div className="d-flex gap-2">
                      <Button color="primary" type="submit" disabled={submitting}>{submitting ? 'Completing...' : 'Mark Complete'}</Button>
                      <Button color="secondary" type="button" onClick={()=>{ setModalSubMode(null); setModalAlert(null) }}>Cancel</Button>
                    </div>
                  </Form>
                </CardBody>
              </Card>
            )
          }
          return (
            <Card className="mb-3 shadow-sm">
              <CardHeader style={{background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', color: '#ffffff'}}>
                <i className="fas fa-users me-2"></i>Counselling Details
              </CardHeader>
              <CardBody>
                <p><strong>Counselling ID:</strong> {renderValue(c.counsellingId)}</p>
                <p><strong>Conducted By:</strong> {renderValue(c.conductedByName)} - {c.conductedById}</p>
                <p><strong>Session Notes:</strong> {renderValue(c.sessionNotes)}</p>
                <p><strong>Session Date:</strong> {c.sessionDate ? formatDate(c.sessionDate) : '-'}</p>
                <p><strong>Status:</strong> <Badge color={getStatusColor(c.status)}>{renderValue(c.status)}</Badge></p>
                <div className="mt-3 d-flex gap-2">
                  {String(c.status).toUpperCase() === 'ISSUED' && (
                    <Button color="primary" onClick={()=>{ setModalSubMode('schedule'); setModalAlert(null); setScheduleForm({ conductedById: '', sessionDate: '' }) }}>Schedule Counselling</Button>
                  )}
                  {String(c.status).toUpperCase() === 'IN_PROGRESS' && c.sessionDate && (new Date(c.sessionDate).getTime() <= Date.now()) && (
                    <Button color="success" onClick={()=>{ setModalSubMode('complete'); setModalAlert(null); setCompleteNotes('') }}>Mark Completed</Button>
                  )}
                </div>
              </CardBody>
            </Card>
          )
        })()}
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <style dangerouslySetInnerHTML={{__html: `
        .penalty-table thead {
          background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%) !important;
          color: #ffffff !important;
        }
      `}} />
      <Card className="shadow-lg border-0 mb-4">
        <div className="bg-primary text-white p-4 rounded-top" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h3 className="mb-2">Penalty Register</h3>
          <p className="mb-0">Manage and view penalties, memos, show cause notices, and counselling sessions.</p>
        </div>
        <CardBody>
          {error && <Alert color="danger" className="mb-3">{error}</Alert>}
          <div className="mb-4 d-flex justify-content-center">
            <ButtonGroup className="flex-wrap">
              <Button color={activeFilter==='penalties' ? 'primary' : 'outline-primary'} onClick={() => setActiveFilter('penalties')} className="me-1 mb-1">Penalties ({penaltiesOnly.length})</Button>
              <Button color={activeFilter==='memos' ? 'primary' : 'outline-primary'} onClick={() => setActiveFilter('memos')} className="me-1 mb-1">Memos ({memos.length})</Button>
              <Button color={activeFilter==='showCause' ? 'primary' : 'outline-primary'} onClick={() => setActiveFilter('showCause')} className="me-1 mb-1">Show Cause ({showCauses.length})</Button>
              <Button color={activeFilter==='counselling' ? 'primary' : 'outline-primary'} onClick={() => setActiveFilter('counselling')} className="me-1 mb-1">Counselling ({counselings.length})</Button>
            </ButtonGroup>
          </div>
          {loading ? (
            <div className="text-center py-5"><Loader /></div>
          ) : (
          <section className="mb-4">
            {activeFilter === 'penalties' && (
              <>
                <h5>Penalties (no memo/show-cause/counselling)</h5>
                {penaltiesOnly.length ? renderPenaltiesTable(penaltiesOnly) : <EmptyState title="No penalties" message="There are no penalties to display right now." />}
              </>
            )}

            {activeFilter === 'memos' && (
              <>
                <h5>Memos</h5>
                {memos.length ? renderMemosTable(memos) : <EmptyState title="No memos" message="There are no memos to display right now." />}
              </>
            )}

            {activeFilter === 'showCause' && (
              <>
                <h5>Show Cause Notices</h5>
                {showCauses.length ? renderShowCauseTable(showCauses) : <EmptyState title="No show-cause notices" message="There are no show-cause notices to display." />}
              </>
            )}

            {activeFilter === 'counselling' && (
              <>
                <h5>Counselling Sessions</h5>
                {counselings.length ? renderCounsellingTable(counselings) : <EmptyState title="No counselling sessions" message="There are no counselling sessions to display." />}
              </>
            )}
          </section>
          )}
        </CardBody>
      </Card>
      {/* Detail modal for memo / showCause / counselling */}
      <Modal isOpen={modalOpen} toggle={closeModal} size="xl" className="modal-dialog-scrollable">
        <div className="modal-header" style={{background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)', color: '#ffffff', borderBottom: 'none'}}>
          <h5 className="modal-title">{modalType ? modalType.toUpperCase() : 'Details'}</h5>
          <button type="button" className="btn-close btn-close-white" onClick={closeModal} aria-label="Close"></button>
        </div>
        <ModalBody className="p-4">
          {renderModalContent()}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={closeModal}>Close</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

export default PenaltyRegister
