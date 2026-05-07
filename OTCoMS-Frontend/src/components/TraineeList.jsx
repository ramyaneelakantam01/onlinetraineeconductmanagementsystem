import React, { useEffect, useState } from 'react'
import { Table, Button, Alert } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import DataTable from './DataTable'
import { formatDate } from '../utils/date'
import { FaTrash } from 'react-icons/fa'
import ConfirmModal from './ConfirmModal'
import { Link } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const TraineeList = () => {
  const [trainees, setTrainees] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const toast = useToast()
  const [deletingId, setDeletingId] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [targetTrainee, setTargetTrainee] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)

  const fetchTrainees = async (p = page, s = size) => {
    setLoading(true)
    try {
      const res = await api.get(`/admin/trainees?page=${p}&size=${s}`)
      if (res?.data?.success) {
        const payload = res.data.data || { items: [] }
        const list = (payload.items || []).slice().sort((a,b)=> (a.traineeId||0) - (b.traineeId||0))
        setTrainees(list)
        setPage(payload.page ?? p)
        setSize(payload.size ?? s)
        setTotalPages(payload.totalPages ?? 1)
        setTotalItems(payload.totalItems ?? list.length)
        toast.push({ color: 'info', title: 'Trainees fetched', message: `Found ${payload.totalItems ?? list.length} trainees` })
      }
      else {
        const msg = res?.data?.message || 'Failed to fetch trainees'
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

  useEffect(() => { fetchTrainees(0, size) }, [])

  // show heading and controls while loading; render the loader in-place instead of early return

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Manage Trainees</h3>
        <Link to="/admin/trainees/create" className="btn btn-primary">Create Trainee</Link>
      </div>

      {error && <Alert color="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Loader /></div>
      ) : (
        <>
        {trainees.length === 0 ? (
          <EmptyState title="No trainees found" message="No active trainees available." />
        ) : (
        <DataTable
          columns={[
            { header: 'ID', accessorKey: 'traineeId' },
            { header: 'Name', accessorKey: 'name' },
            { header: 'Email', accessorKey: 'email' },
            { header: 'Phone', accessorKey: 'phone' },
            { header: 'Batch', accessorKey: 'batchName' },
            { header: 'Course Proctor', accessorKey: 'courseProctorName' },
            { header: 'Class Proctor', accessorKey: 'classProctorName' },
            { header: 'Status', accessorKey: 'status' },
            // { header: 'Created on', accessorKey: 'createdTime', cell: info => formatDate(info.getValue()) },
            {
              header: 'Actions', id: 'actions', cell: info => (
                <div style={{display:'flex', alignItems:'center'}}>
                  <Link to={`/admin/trainees/${info.row.original.traineeId}/edit`} className="btn btn-sm btn-success me-2">Edit</Link>
                  <Button size="sm" color="link" title="Delete" onClick={() => { const id = info.row.original.traineeId; setTargetTrainee(trainees.find(t=>t.traineeId===id)); setShowConfirm(true) }} style={{backgroundColor:'#fcdce1'}}>
                    <FaTrash color="#fb4e60" />
                  </Button>
                </div>
              )
            }
          ]}
          data={trainees}
          page={page}
          size={size}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={(p)=>fetchTrainees(p, size)}
          onPageSizeChange={(s)=> { setSize(s); fetchTrainees(0, s) }}
          rowKey={'traineeId'}
        />
        )}

        <ConfirmModal
          isOpen={showConfirm}
          toggle={() => { setShowConfirm(false); setTargetTrainee(null); }}
          title="Confirm Delete"
          message={targetTrainee ? `Are you sure you want to delete trainee ${targetTrainee.name || targetTrainee.traineeId}?` : 'Are you sure?'}
          confirmText="Delete"
          confirmColor="danger"
          onConfirm={async () => {
            if (!targetTrainee) return
            setConfirmLoading(true)
            setDeletingId(targetTrainee.traineeId)
            try {
              await api.delete(`/admin/trainees/${targetTrainee.traineeId}`)
              toast.push({ color: 'success', title: 'Trainee deleted', message: `Trainee ${targetTrainee.name || targetTrainee.traineeId} removed` })
              setShowConfirm(false)
              setTargetTrainee(null)
              await fetchTrainees()
            } catch (err) {
              const msg = err?.response?.data?.message || err?.message || 'Delete failed'
              toast.push({ color: 'danger', title: 'Delete failed', message: msg })
            } finally {
              setConfirmLoading(false)
              setDeletingId(null)
            }
          }}
          loading={confirmLoading}
        />
        </>
      )}
    </div>
  )
}

export default TraineeList
