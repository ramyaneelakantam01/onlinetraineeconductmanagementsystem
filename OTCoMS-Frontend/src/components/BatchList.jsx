import React, { useEffect, useState } from 'react'
import { Table, Button } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import DataTable from './DataTable'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const BatchList = () => {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const navigate = useNavigate()
  const toast = useToast()

  const fetchBatches = async (p = page, s = size) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/admin/batches?page=${p}&size=${s}`)
      if (res?.data?.success) {
        const payload = res.data.data || { items: [] }
        const list = (payload.items || []).slice().sort((a,b)=> (a.batchId||0) - (b.batchId||0))
        setBatches(list)
        setPage(payload.page ?? p)
        setSize(payload.size ?? s)
        setTotalPages(payload.totalPages ?? 1)
        setTotalItems(payload.totalItems ?? list.length)
        toast.push({ color: 'info', title: 'Batches fetched', message: `Found ${payload.totalItems ?? list.length} batches` })
      }
      else setError(res?.data?.message || 'Failed to fetch batches')
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBatches(0, size) }, [])

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Batches</h3>
        <div>
          <Button color="primary" onClick={() => navigate('/admin/batches/create')}>Create Batch</Button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><Loader /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        batches.length === 0 ? (
          <EmptyState title="No batches" message="No batches found. Create one to get started." />
        ) : (
          <DataTable
            columns={[
              { header: 'ID', accessorKey: 'batchId' },
              { header: 'Name', accessorKey: 'batchName' },
              { header: 'Course', accessorKey: 'course' },
              { header: 'Course Proctor', accessorKey: 'courseProctorName' },
              { header: 'Class Proctor', accessorKey: 'classProctorName' },
              { header: 'Start', accessorKey: 'startDate' },
              { header: 'End', accessorKey: 'endDate' },
              {
                header: 'Actions',
                id: 'actions',
                // use accessorFn or row.original to avoid duplicating the accessorKey used by the ID column
                cell: info => (
                  <Button size="sm" color="success" tag={Link} to={`/admin/batches/${info.row.original.batchId}/edit`} className="me-2">Edit</Button>
                )
              }
            ]}
            data={batches}
            page={page}
            size={size}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={(p) => fetchBatches(p, size)}
            onPageSizeChange={(s) => { setSize(s); fetchBatches(0, s) }}
            rowKey={'batchId'}
          />
        )
      )}
    </div>
  )
}

export default BatchList
