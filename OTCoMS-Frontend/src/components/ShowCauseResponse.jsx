import React, { useState } from 'react'
import { Container, Row, Col, Input, Button, Card, CardBody, CardTitle, CardText, FormGroup, Label, Spinner } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const ShowCauseResponse = () => {
  const [traineeId, setTraineeId] = useState('')
  const [scId, setScId] = useState('')
  const [notice, setNotice] = useState(null)
  const [hasFetched, setHasFetched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [response, setResponse] = useState('')
  const [responding, setResponding] = useState(false)
  const [emptyMessage, setEmptyMessage] = useState('No show-cause notice found with the provided IDs.')
  const [emptyTitle, setEmptyTitle] = useState('No notice found')
  const toast = useToast()

  const fetchNotice = async () => {
    // Reset states for fresh fetch
    setNotice(null)
    setHasFetched(false)
    setEmptyTitle('No notice found')
    setEmptyMessage('No show-cause notice found with the provided IDs.')
    setError(null)

    if (!traineeId || !scId) {
      const m = 'Enter both trainee id and show cause id'
      setError(m)
      toast.push({ color: 'warning', title: 'Validation', message: m })
      return
    }
    setHasFetched(true)
    setLoading(true)
    try {
      const res = await api.get(`/trainee/showcause/showcause/${scId}?traineeId=${traineeId}`)
      if (!res?.data?.success) {
        // Notice not found
        setNotice(null)
        setEmptyTitle('No notice found')
        setEmptyMessage('No show-cause notice found with the provided IDs.')
        toast.push({ color: 'warning', title: 'Notice not found', message: res?.data?.message || 'Show-cause notice not found' })
      } else if (res?.data?.data === null) {
        // Already responded
        setNotice(null)
        setEmptyTitle('Show cause status')
        setEmptyMessage('Already responded to show cause.')
        toast.push({ color: 'info', title: 'Show Cause Status', message: 'Already responded to show cause' })
      } else {
        // Notice found
        setNotice(res.data.data)
        toast.push({ color: 'info', title: 'Notice fetched', message: `Show cause notice ${scId} fetched successfully` })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to fetch'
      setError(msg)
      toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  const respond = async (scId, text) => {
    if (!text) {
      const m = 'Enter response text'
      setError(m)
      toast.push({ color: 'warning', title: 'Validation', message: m })
      return
    }
    setResponding(true)
    try {
      await api.post('/trainee/showcause/respond', { scId, responseText: text })
      // update the notice
      setNotice(null)
      setResponse('')
      toast.push({ color: 'success', title: 'Responded', message: 'Show-cause response submitted' })
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to respond')
      toast.push({ color: 'danger', title: 'Response failed', message: err?.response?.data?.message || err.message || 'Failed to respond' })
    } finally {
      setResponding(false)
    }
  }

  return (
    <Container className="py-4">
      <Row className="mb-3">
        <Col md={7} className="mx-auto">
          <h4 className="mb-1">Respond to Show-Cause Notice</h4>
          <p className="text-muted lsrge">Enter your Trainee ID and Show Cause ID to fetch and respond to the notice. This feature is public.</p>

          <div className="d-flex justify-content-center align-items-center gap-2">
            <Input
              bsSize="md"
              style={{ width: 150, padding:"5px 15px" }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={traineeId}
              onChange={e => {
                setTraineeId(e.target.value.replace(/\D/g, ''))
                // reset fetched state while user edits the id
                setHasFetched(false)
              }}
              placeholder="Trainee ID"
            />
            <Input
              bsSize="md"
              style={{ width: 150, padding:"5px 15px" }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={scId}
              onChange={e => {
                setScId(e.target.value.replace(/\D/g, ''))
                // reset fetched state while user edits the id
                setHasFetched(false)
              }}
              placeholder="Show Cause ID"
            />
            <Button style={{ padding:"5px 15px" }} color="primary" size="md" onClick={fetchNotice} disabled={loading}>{loading ? <Spinner color="light" inline size="sm" /> : 'Fetch'}</Button>
          </div>
          {error && <div className="text-danger mt-2 large">{error}</div>}
        </Col>
      </Row>

      <Row>
        {notice === null && !loading && hasFetched && (
          <Col md={7} className="mx-auto">
            <EmptyState key={Math.random()} title={emptyTitle} message={emptyMessage} />
          </Col>
        )}

        {notice && (
          <Col md={7} className="mx-auto mb-3" key={notice.scId}>
            <Card className="shadow-sm">
              <CardBody className="py-2">
                <CardTitle color='info' tag="h6" className="mb-1">SCID: {notice.scId} TID: {notice.traineeId}</CardTitle>
                <CardTitle tag="h6" className="mb-1">{notice.subject || 'Show Cause Notice'}</CardTitle>
                <CardText className="small text-muted mb-1">Issued Date: {notice.issueDate ? new Date(notice.issueDate).toLocaleString() : '-'}</CardText>
                <CardText className="small mb-2">{notice.description || 'You have received a show-cause notice. Please respond below.'}</CardText>
                <FormGroup className="mb-2">
                  <Label for={`response-${notice.scId}`} className="small">Your Response</Label>
                  <Input
                    bsSize="sm"
                    type="textarea"
                    id={`response-${notice.scId}`}
                    rows={3}
                    placeholder="Enter response"
                    value={response}
                    onChange={e => setResponse(e.target.value)}
                  />
                </FormGroup>
                <div className="text-end">
                  <Button color="primary" size="sm" onClick={() => respond(notice.scId, response.trim())} disabled={responding}>
                    {responding ? <><Spinner color="light" inline size="sm" /> Submitting...</> : 'Submit'}
                  </Button>
                </div>
              </CardBody>
            </Card>
          </Col>
        )}
      </Row>
    </Container>
  )
}

export default ShowCauseResponse
