import React, { useEffect, useState, useCallback } from 'react'
import { Table, Alert } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import DataTable from './DataTable'
import { formatDate } from '../utils/date'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const MyInfractions = () => {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const toast = useToast()

  const fetchMine = useCallback(async (p, s) => {
    p = Number.isInteger(p) ? p : 0
    s = Number.isInteger(s) ? s : 10
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/infractions/reported-by/me?page=${p}&size=${s}`)
      if (res?.data?.success) {
        const payload = res.data.data || { items: [] }
        const items = (payload.items || []).slice().sort((a,b)=> (a.infractionId||0) - (b.infractionId||0))
        setList(items)
        setPage(payload.page ?? p)
        setSize(payload.size ?? s)
        setTotalPages(payload.totalPages ?? 1)
        setTotalItems(payload.totalItems ?? items.length)
        toast.push({ color: 'info', title: 'Infractions fetched', message: `Found ${payload.totalItems ?? items.length} infractions` })
      }
      else {
        const msg = res?.data?.message || 'Failed to fetch infractions'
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
  }, [toast])

  // load first page (default size 10)
  useEffect(() => { fetchMine(0, 5) }, [fetchMine])

  // if (loading) return <div className="text-center py-5"><Loader /></div>

  return (
    <div className="container mt-4">
      <h3>Infractions You Recorded</h3>
      {error && <Alert color="danger">{error}</Alert>}
      {loading ? <div className="text-center py-5"><Loader /></div>
      : list.length === 0 ? (
        <EmptyState title="No infractions found" message="You haven't recorded any infractions yet." />
      ) : (
        <DataTable
          columns={[
            { header: 'ID', accessorKey: 'infractionId' },
            { header: 'Trainee', accessorKey: 'traineeName' },
            { header: 'Category', accessorKey: 'categoryName' },
            { header: 'Type', accessorKey: 'typeName' },
            { header: 'Remarks', accessorKey: 'remarks' },
            { header: 'Incident', accessorKey: 'incidentTime', cell: info => formatDate(info.getValue()) },
            { header: 'Status', accessorKey: 'status' },
            { header: 'Recorded', accessorKey: 'createdTime', cell: info => formatDate(info.getValue()) }
          ]}
          data={list}
          page={page}
          size={size}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={(p) => fetchMine(p, size)}
          onPageSizeChange={(s) => { setSize(s); fetchMine(0, s) }}
          rowKey={'infractionId'}
        />
      )}
    </div>
  )
}

export default MyInfractions
