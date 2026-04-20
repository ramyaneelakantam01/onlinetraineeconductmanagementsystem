import React, { useState } from 'react'
import { Container, Row, Col, Input, Button, Card, CardBody, CardTitle, CardText, Spinner } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const AcknowledgeMemo = () => {
  const [traineeId, setTraineeId] = useState('')
  const [memoId, setMemoId] = useState('')
  const [memo, setMemo] = useState(null)
  const [hasFetched, setHasFetched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [acknowledging, setAcknowledging] = useState(false)
  const [emptyMessage, setEmptyMessage] = useState('No memo found with the provided IDs.')
  const [emptyTitle, setEmptyTitle] = useState('No memo found')

  const toast = useToast()

  const fetchMemo = async () => {
    // Reset states for fresh fetch
    setMemo(null)
    setHasFetched(false)
    setEmptyTitle('No memo found')
    setEmptyMessage('No memo found with the provided IDs.')
    setError(null)

    if (!traineeId || !memoId) {
      const m = 'Enter both trainee id and memo id'
      setError(m)
      toast.push({ color: 'warning', title: 'Validation', message: m })
      return
    }
    setHasFetched(true)
    setLoading(true)
    try {
      const res = await api.get(`/trainee/memos/memo/${memoId}?traineeId=${traineeId}`)
      if (!res?.data?.success) {
        // Memo not found
        setMemo(null)
        setEmptyTitle('No memo found')
        setEmptyMessage('No memo found with the provided IDs.')
        toast.push({ color: 'warning', title: 'Memo not found', message: res?.data?.message || 'Memo not found' })
      } else if (res?.data?.data === null) {
        // Already acknowledged
        setMemo(null)
        setEmptyTitle('Memo status')
        setEmptyMessage('Memo already acknowledged.')
        toast.push({ color: 'info', title: 'Memo Status', message: 'Memo already acknowledged' })
      } else {
        // Memo found
        setMemo(res.data.data)
        toast.push({ color: 'info', title: 'Memo fetched', message: `Memo ${memoId} fetched successfully` })
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to fetch'
      setError(msg)
      toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  const acknowledge = async (memoId) => {
    setAcknowledging(true)
    try {
      await api.post('/trainee/memos/acknowledge', { memoId })
      // remove the memo from the list
      setMemo(null)
      toast.push({ color: 'success', title: 'Acknowledged', message: 'Memo acknowledged successfully' })
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to acknowledge'
      setError(msg)
      toast.push({ color: 'danger', title: 'Acknowledge failed', message: msg })
    } finally {
      setAcknowledging(false)
    }
  }

  return (
    <Container className="py-4">
      <Row className="mb-3">
        <Col md={7} className="mx-auto">
          <h4 className="mb-1">Acknowledge Memo</h4>
          <p className="text-muted large">Enter your Trainee ID and Memo ID to fetch and acknowledge the memo. This feature is available without signing in.</p>

          <div className="d-flex justify-content-center align-items-center gap-2">
            <Input
              id="traineeId"
              bsSize="md"
              style={{ width: 150, padding:"5px 15px" }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={traineeId}
              onChange={e => {
                setTraineeId(e.target.value.replace(/\D/g, ''))
                // reset fetched state when trainee id changes
                setHasFetched(false)
              }}
              placeholder="Trainee ID"
            />
            <Input
              id="memoId"
              bsSize="md"
              style={{ width: 150, padding:"5px 15px" }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={memoId}
              onChange={e => {
                setMemoId(e.target.value.replace(/\D/g, ''))
                // reset fetched state when memo id changes
                setHasFetched(false)
              }}
              placeholder="Memo ID"
            />
            <Button style={{ padding:"5px 15px" }} color="primary" size="md" onClick={fetchMemo} disabled={loading}>{loading ? <Spinner color="light" inline size="sm" /> : 'Fetch'}</Button>
          </div>
          {error && <div className="text-danger mt-2 large">{error}</div>}
        </Col>
      </Row>

      <Row>
        {memo === null && !loading && hasFetched && (
          <Col md={7} className="mx-auto">
            <EmptyState key={Math.random()} title={emptyTitle} message={emptyMessage} />
          </Col>
        )}

        {memo && (
          <Col md={7} className="mx-auto mb-3" key={memo.memoId}>
            <Card className="shadow-sm">
              <CardBody className="py-2">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <CardTitle color='info' tag="h6" className="mb-1">MID: {memo.memoId} TID: {memo.traineeId}</CardTitle>
                    <CardTitle tag="h6" className="mb-1">{memo.subject || 'Memo'}</CardTitle>
                    <CardText className="small text-muted mb-1">Issued Date: {memo.issueDate ? new Date(memo.issueDate).toLocaleString() : '-'}</CardText>
                    <CardText className="small mb-2">{memo.description || 'You have been issued a memo. Please acknowledge after reading.'}</CardText>
                    <div className="small text-muted">Status: {memo.status}</div>
                  </div>
                </div>
                <div className="text-end">
                  <Button color="success" size="sm" onClick={() => acknowledge(memo.memoId)} disabled={acknowledging}>
                    {acknowledging ? <><Spinner color="light" inline size="sm"/> Acknowledging... </> : 'Acknowledge'}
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

export default AcknowledgeMemo
