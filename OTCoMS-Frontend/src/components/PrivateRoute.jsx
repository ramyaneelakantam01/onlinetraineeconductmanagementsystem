import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import AccessDenied from '../components/AccessDenied'

const PrivateRoute = ({ children, roles = [] }) => {
  const user = useSelector((state) => state.auth.user)

  if (!user) return <Navigate to="/login" replace />

  if (roles && roles.length > 0) {
    const userRoles = user.roles || []

    const hasRole = userRoles.some(r => {
      if (!r) return false
      if (typeof r === 'string') return roles.includes(r)
      if (typeof r === 'object' && r.roleName) return roles.includes(r.roleName)
      return false
    })

    if (!hasRole) {
      return <AccessDenied />
    }
  }

  return children
}

export default PrivateRoute