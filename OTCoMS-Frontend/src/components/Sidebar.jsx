import React, { useState } from 'react'
import { Nav, NavItem, NavLink, Button, Offcanvas, OffcanvasBody, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useToast } from './ToastProvider'
import { FiLayers, FiUsers, FiAlertTriangle, FiTag, FiUser, FiFileText, FiMail, FiEdit3, FiClipboard, FiLogIn, FiLock } from 'react-icons/fi'
import { logoutUser } from '../store/authSlice'

const Sidebar = ({ isOpen = false, toggle = () => {} }) => {
  // Read only `auth.user` per app conventions
  const user = useSelector((state) => state.auth?.user)

  // Extract roles safely (array of strings)
  const userRoles = (() => {
    if (!user) return []
    const roles = user.roles || []
    return roles.map(r => (typeof r === 'string' ? r : (r && r.roleName) ? r.roleName : null)).filter(Boolean)
  })()

  const hasRole = (r) => userRoles.includes(r)

  // Role specific items with small icons (using emoji to avoid extra deps)
  const adminItems = [
    { to: '/admin/batches', label: 'Manage Batches', icon: <FiLayers /> },
    { to: '/admin/infraction-types', label: 'Infraction Types', icon: <FiAlertTriangle /> },
    { to: '/admin/infraction-categories', label: 'Infraction Categories', icon: <FiTag /> },
    { to: '/admin/governance-matrix', label: 'Governance Matrix', icon: <FiClipboard /> },
    { to: '/admin/trainees', label: 'Manage Trainees', icon: <FiUsers /> },
    { to: '/admin/users', label: 'Manage Users', icon: <FiUser /> },
    { to: '/penalties', label: 'Penalty Register', icon: <FiFileText /> },
  ]

  // Public items accessible without login
  const publicItems = [
    { to: '/public/memos', label: 'Acknowledge Memo', icon: <FiMail /> },
    { to: '/public/showcause', label: 'Respond to Show-Cause', icon: <FiFileText /> },
  ]

  const courseProctorItems = [
    { to: '/penalties', label: 'Penalty Register', icon: <FiFileText /> }
  ]
  const classProctorItems = [
    { to: '/infractions/add', label: 'Record an Infraction', icon: <FiEdit3 /> },
    { to: '/infractions/my', label: 'My Recorded Infractions', icon: <FiClipboard /> },
  ]

  const renderLink = (item) => (
    <NavItem key={item.to}>
      <NavLink tag={Link} to={item.to} onClick={toggle} className="d-flex align-items-center gap-2 py-2 sidebar-link">
        <span aria-hidden className="sidebar-icon" style={{ width: 28, textAlign: 'center' }}>{item.icon}</span>
        <span className="sidebar-label">{item.label}</span>
      </NavLink>
    </NavItem>
  )

  const renderNavLinks = () => (
    <Nav vertical className="flex-column">
      {hasRole('ADMIN') && (
        <>
          <div className="sidebar-section">Administration</div>
          {adminItems.map(renderLink)}
        </>
      )}

      {hasRole('CLASS_PROCTOR') && (
        <>
          <div className="sidebar-section">Class Proctor</div>
          {classProctorItems.map(renderLink)}
        </>
      )}

      {hasRole('COURSE_PROCTOR') && (
        <>
          <div className="sidebar-section">Course Proctor</div>
          {courseProctorItems.map(renderLink)}
        </>
      )}

    </Nav>
  )

  const dispatch = useDispatch()
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const toast = useToast()

  const confirmLogout = async () => {
    try {
      await dispatch(logoutUser())
    } catch {
      // ignore errors
    } finally {
      setLogoutModalOpen(false)
      try { toggle() } catch {
        // ignore
      }
      toast.push({ color: 'success', title: 'Logged out', message: 'You have been logged out.' })
    }
  }

  return (
    <>
      <style>{`
        .sidebar-link {
          transition: all 0.2s ease;
          border-radius: 6px;
          margin: 2px 8px;
          padding: 8px 12px !important;
          color: #374151 !important;
        }
        .sidebar-link:hover {
          background-color: rgba(13, 110, 253, 0.1);
          color: #0d6efd !important;
          text-decoration: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .sidebar-icon {
          color: #0d6efd;
        }
        .sidebar-section {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          padding: 6px 12px;
          margin: 8px 8px 4px;
          border-radius: 8px;
          border-left: 4px solid #0d6efd;
          font-weight: 600;
          color: #495057;
        }
        .sidebar-header {
          background: linear-gradient(135deg, #0a58ca 0%, #267bfa 100%);
          color: white;
          border-radius: 8px;
        }
      `}</style>
      <Offcanvas isOpen={isOpen} toggle={toggle} direction="start" style={{ width: 300 }}>
        <OffcanvasBody>
          <div className="d-flex align-items-center justify-content-between mb-2 p-2 rounded sidebar-header">
            <div>
              <strong className="h6 mb-0">OTCoMS</strong>
              {user ? <div className="small" style={{ opacity: 0.9 }}>{user.name || user.fullName || user.username}</div> : null}
            </div>
            <button aria-label="Close sidebar" type="button" className="btn-close btn-close-white" onClick={toggle} />
          </div>

          {!user && (
            <>
              <div className="sidebar-section">Quick Actions</div>
              <Nav vertical className="flex-column mb-3">
                {publicItems.map(item => (
                  <NavItem key={item.to}>
                    <NavLink tag={Link} to={item.to} onClick={toggle} className="d-flex align-items-center gap-2 py-2 sidebar-link">
                      <span aria-hidden style={{ width: 22, textAlign: 'center' }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  </NavItem>
                ))}
              </Nav>
            </>
          )}

          {user ? (
            <>
              {renderNavLinks()}

              <hr />
              <div className="d-grid">
                <Button color="outline-danger" onClick={() => setLogoutModalOpen(true)} size="sm">Logout</Button>
              </div>
            </>
          ) : (
            <div className="text-center p-3">
              <div className="mb-3" style={{ fontSize: 36 }}><FiLock /></div>
              <h6>Please Login</h6>
              <p className="text-muted small">You need to Login to access the application features.</p>
              <div className="d-grid">
                <Button color="primary" tag={Link} to="/login" onClick={toggle}>Login</Button>
              </div>
            </div>
          )}
        </OffcanvasBody>
      </Offcanvas>
      <Modal isOpen={logoutModalOpen} toggle={() => setLogoutModalOpen(false)} centered>
        <ModalHeader toggle={() => setLogoutModalOpen(false)}>Confirm Logout</ModalHeader>
        <ModalBody>Are you sure you want to log out?</ModalBody>
        <ModalFooter>
          <Button color="secondary" size="md" onClick={() => setLogoutModalOpen(false)}>Cancel</Button>
          <Button color="danger" size="md" onClick={confirmLogout}>Logout</Button>
        </ModalFooter>
      </Modal>
    </>
  )
}

export default Sidebar
