import React, { useEffect, useState } from 'react'
import { Table, Button } from 'reactstrap'
import { FaTrash } from 'react-icons/fa'
import Loader from './Loader'
import ConfirmModal from './ConfirmModal'
import EmptyState from './EmptyState'
import DataTable from './DataTable'
import { formatDate } from '../utils/date'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const GovernanceMatrixList = () => {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [target, setTarget] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const renderVal = (v) => (v === null || v === undefined || v === '' ? '--' : v)

  const fetch = async (p = page, s = size) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/admin/governance-matrix?page=${p}&size=${s}`)
      if (res?.data?.success) {
        const payload = res.data.data || { items: [] }
        // Ensure entries are sorted by ID ascending
        const list = (payload.items || []).slice().sort((a, b) => (a.matrixId || 0) - (b.matrixId || 0))
        setEntries(list)
        setPage(payload.page ?? p)
        setSize(payload.size ?? s)
        setTotalPages(payload.totalPages ?? 1)
        setTotalItems(payload.totalItems ?? list.length)
        toast.push({ color: 'info', title: 'Governance rules fetched', message: `Found ${payload.totalItems ?? list.length} rules` })
      } else {
        const msg = res?.data?.message || 'Failed to fetch rules'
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

  useEffect(() => { fetch(0, size) }, [])

  const confirmDelete = async () => {
    if (!target) return
    setConfirmLoading(true)
    setDeletingId(target.matrixId)
    try {
      await api.delete(`/admin/governance-matrix/${target.matrixId}`)
      toast.push({ color: 'success', title: 'Rule deleted', message: `Operation successful` })
      setShowConfirm(false)
      setTarget(null)
      await fetch()
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Delete failed'
      toast.push({ color: 'danger', title: 'Delete failed', message: msg })
    } finally {
      setConfirmLoading(false)
      setDeletingId(null)
    }
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Governance Matrix</h3>
        <div>
          <Button color="primary" onClick={() => navigate('/admin/governance-matrix/create')}>Create Rule</Button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><Loader /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          {entries.length === 0 ? (
            <EmptyState title="No governance rules" message="No governance rules configured yet." />
          ) : (
            <DataTable
              columns={[
                { header: 'ID', accessorKey: 'matrixId' },
                { header: 'Category', accessorKey: 'categoryName' },
                { header: 'Repeat Count', accessorKey: 'repeatedCount' },
                { header: 'Penalty', accessorKey: 'penaltyType' },
                { header: 'Memo', accessorKey: 'memo' },
                { header: 'Show Cause', accessorKey: 'showcause' },
                { header: 'Counselling', accessorKey: 'counselling' },
                { header: 'Created', accessorKey: 'createdTime', cell: info => formatDate(info.getValue()) },
                { header: 'Actions', id: 'actions', cell: info => (
                    <div style={{display:'flex',alignItems:'center'}}>
                      <Button size="sm" color="success" tag={Link} to={`/admin/governance-matrix/${info.row.original.matrixId}/edit`} className="me-2">Edit</Button>
                      <Button size="sm" color="link" title="Delete" disabled={deletingId === info.row.original.matrixId} onClick={()=>{ const id = info.row.original.matrixId; setTarget(entries.find(e=>e.matrixId===id)); setShowConfirm(true)}} style={{backgroundColor:'#fcdce1'}}>
                        <FaTrash color="#fb4e60" />
                      </Button>
                    </div>
                  ) }
              ]}
              data={entries}
              page={page}
              size={size}
              totalPages={totalPages}
              totalItems={totalItems}
              onPageChange={(p)=>fetch(p, size)}
              onPageSizeChange={(s)=>{ setSize(s); fetch(0, s) }}
              rowKey={'matrixId'}
            >
            </DataTable>
          )}

          <ConfirmModal
            isOpen={showConfirm}
            toggle={() => { setShowConfirm(false); setTarget(null) }}
            title="Confirm Delete"
            message={target ? `Delete governance rule for ${target.categoryName} repeated ${target.repeatedCount}?` : 'Are you sure?'}
            confirmText="Delete"
            confirmColor="danger"
            onConfirm={confirmDelete}
            loading={confirmLoading}
          />
        </>
      )}
    </div>
  )
}

export default GovernanceMatrixList
