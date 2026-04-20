import React, { useEffect, useState } from 'react'
import { Table, Button } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const InfractionTypeList = () => {
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const toast = useToast()

  const fetchTypes = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/infraction-types')
      if (res?.data?.success) {
        const list = (res.data.data || []).slice().sort((a,b)=> (a.typeId||0) - (b.typeId||0))
        setTypes(list)
        toast.push({ color: 'info', title: 'Types fetched', message: `Found ${list.length} types` })
      }
      else setError(res?.data?.message || 'Failed to fetch types')
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTypes() }, [])

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Infraction Types</h3>
        <div>
          <Button color="primary" onClick={() => navigate('/admin/infraction-types/create')}>Create Type</Button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><Loader /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        types.length === 0 ? (
          <EmptyState title="No types" message="No infraction types available." />
        ) : (
          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Type Name</th>
              </tr>
            </thead>
            <tbody>
              {types.map(t => (
                <tr key={t.typeId}>
                  <td>{t.typeId}</td>
                  <td>{t.typeName}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )
      )}
    </div>
  )
}

export default InfractionTypeList
