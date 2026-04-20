import React, { useEffect, useState } from 'react'
import { Table, Button } from 'reactstrap'
import { FaTrash } from 'react-icons/fa'
import Loader from './Loader'
import ConfirmModal from './ConfirmModal'
import EmptyState from './EmptyState'
import DataTable from './DataTable'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const UserList = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [targetUser, setTargetUser] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const fetchUsers = async (p = page, s = size) => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(`/admin/users?page=${p}&size=${s}`)
      if (res?.data?.success) {
        const payload = res.data.data || { items: [] }
        const list = (payload.items || []).slice().sort((a,b)=> (a.userId||0) - (b.userId||0))
        setUsers(list)
        setPage(payload.page ?? p)
        setSize(payload.size ?? s)
        setTotalPages(payload.totalPages ?? 1)
        setTotalItems(payload.totalItems ?? list.length)
        toast.push({ color: 'info', title: 'Users fetched', message: `Found ${payload.totalItems ?? list.length} users` })
      }
      else {
        const msg = res?.data?.message || 'Failed to fetch users'
        setError(msg)
        toast.push({ color: 'danger', title: 'Failed', message: msg })
      }
    } catch (err) {
      {
        const msg = err?.response?.data?.message || err.message
        setError(msg)
        toast.push({ color: 'danger', title: 'Fetch failed', message: msg })
      }
    } finally {
      setLoading(false)
    }
  }

  const confirmDelete = async () => {
    if (!targetUser) return
    setConfirmLoading(true)
    setDeletingId(targetUser.userId)
    try {
      await api.delete(`/admin/users/${targetUser.userId}`)
      toast.push({ color: 'success', title: 'User deleted', message: `User ${targetUser.name || targetUser.userId} removed` })
      setShowConfirm(false)
      setTargetUser(null)
      await fetchUsers()
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Delete failed'
      toast.push({ color: 'danger', title: 'Delete failed', message: msg })
    } finally {
      setConfirmLoading(false)
      setDeletingId(null)
    }
  }


  useEffect(() => { fetchUsers(0, size) }, [])

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Users</h3>
        <div>
          <Button color="primary" onClick={() => navigate('/admin/users/create')}>Create User</Button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><Loader /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
        {users.length === 0 ? (
          <EmptyState title="No users found" message="No active users available right now." />
        ) : (
        <DataTable
          columns={[
            { header: 'ID', accessorKey: 'userId' },
            { header: 'Name', accessorKey: 'name' },
            { header: 'Email', accessorKey: 'email' },
            { header: 'Phone', accessorKey: 'phone' },
            { header: 'Status', accessorKey: 'status' },
            { header: 'Roles', accessorKey: 'roles', cell: row => ((row.getValue() || []).map(r=> r.roleName || r).join(', ')) },
            {
              header: 'Actions', id: 'actions', cell: info => (
                <div style={{display:'flex', alignItems:'center'}}>
                  <Button size="sm" color="success" tag={Link} to={`/admin/users/${info.row.original.userId}/edit`} className="me-2">Edit</Button>
                  <Button
                    size="sm"
                    color="link"
                    title={`Delete`}
                    disabled={deletingId === info.row.original.userId}
                    onClick={() => { setTargetUser(users.find(u=>u.userId===info.row.original.userId)); setShowConfirm(true) }}
                    style={{backgroundColor:"#fcdce1"}}
                  >
                    <FaTrash color="#fb4e60" style={{ verticalAlign: 'middle' }} />
                  </Button>
                </div>
              )
            }
          ]}
          data={users}
          page={page}
          size={size}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={(p)=>fetchUsers(p, size)}
          onPageSizeChange={(s)=>{ setSize(s); fetchUsers(0, s) }}
          rowKey={'userId'}
        >
        </DataTable>
        )}

        <ConfirmModal
          isOpen={showConfirm}
          toggle={() => { setShowConfirm(false); setTargetUser(null); }}
          title="Confirm Delete"
          message={targetUser ? `Are you sure you want to delete user ${targetUser.name || targetUser.userId}?` : 'Are you sure?'}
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

export default UserList
