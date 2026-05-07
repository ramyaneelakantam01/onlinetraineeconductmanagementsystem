import React, { useEffect, useState } from 'react'
import { Table, Button } from 'reactstrap'
import Loader from './Loader'
import EmptyState from './EmptyState'
import { useNavigate } from 'react-router-dom'
import api from '../api/axiosClient'
import { useToast } from './ToastProvider'

const InfractionCategoryList = () => {
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const toast = useToast()

  const fetchCats = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/infraction-categories')
      if (res?.data?.success) {
        const list = (res.data.data || []).slice().sort((a,b)=> (a.categoryId||0) - (b.categoryId||0))
        setCats(list)
        toast.push({ color: 'info', title: 'Categories fetched', message: `Found ${list.length} categories` })
      }
      else setError(res?.data?.message || 'Failed to fetch categories')
    } catch (err) {
      setError(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCats() }, [])

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Infraction Categories</h3>
        <div>
          <Button color="primary" onClick={() => navigate('/admin/infraction-categories/create')}>Create Category</Button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><Loader /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        cats.length === 0 ? (
          <EmptyState title="No categories" message="No infraction categories available." />
        ) : (
        <Table responsive bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {cats.map(c => (
              <tr key={c.categoryId}>
                <td>{c.categoryId}</td>
                <td>{c.categoryName}</td>
                <td>{c.typeName}</td>
                <td>{c.description}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        )
      )}
    </div>
  )
}

export default InfractionCategoryList
