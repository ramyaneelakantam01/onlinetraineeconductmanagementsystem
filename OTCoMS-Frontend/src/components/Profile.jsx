import React from 'react'
import { useSelector } from 'react-redux'
import { Container, Row, Col, Card, CardBody, Badge, Button } from 'reactstrap'
import { useToast } from './ToastProvider'
import { FiMail, FiPhone, FiCalendar, FiUser, FiShield } from 'react-icons/fi'

const Profile = () => {
  const user = useSelector((state) => state.auth.user)
  const toast = useToast()
  if (!user) {
    return (
      <Container className="py-5">
        <Row>
          <Col>
            <Card className="shadow-sm border-0">
              <CardBody className="text-center p-5">
                <h4 className="mb-2">No user data available</h4>
                <p className="text-muted">Please login to view your profile.</p>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    )
  }

  const formatDate = (date) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
  }

  const roles = (user.roles || [])
    .map((r) => (r.roleName ? r.roleName : r))
    .join(', ')


  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md="8">
          {/* Profile Header Card */}
          <Card className="shadow-sm border-0 mb-4 profile-card">
            <CardBody className="p-0 d-flex flex-column flex-md-row overflow-hidden">
              <div className="profile-header d-flex align-items-center p-4 p-md-5 w-100">
                <div className="d-flex align-items-center w-100 gap-3">
                  {/* Avatar: always show first initial with themed background */}
                  <div className="profile-avatar bg-gradient">
                    <div className="avatar-letter">{(user.name || user.email || 'U').charAt(0).toUpperCase()}</div>
                  </div>

                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center justify-content-between gap-3 flex-column flex-md-row w-100">
                      <div>
                        <h3 className="mb-1 profile-name">{user.name || user.email}</h3>
                        <div className="text-muted small profile-roles">{roles || 'No roles assigned'}</div>
                      </div>

                      <div className="d-flex gap-2 mt-3 mt-md-0">
                        <Badge color="success" pill className="py-2 px-3 align-self-center">{user.status || 'ACTIVE'}</Badge>
                        <Button size="sm" color="light" onClick={() => toast.push({ color: 'info', title: 'Edit profile', message: 'Feature coming soon' })}>Edit Profile</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* User Info Card */}
          <Card className="shadow-sm border-0">
            <CardBody className="p-4">

              <h5 className="mb-4 text-primary">Profile Information</h5>

              <Row className="gy-3">

                <Col md="6">
                  <div className="d-flex align-items-center gap-2 text-muted small"><FiMail /> Email</div>
                  <div className="fw-semibold">{user.email || '-'}</div>
                </Col>

                <Col md="6">
                  <div className="d-flex align-items-center gap-2 text-muted small"><FiPhone /> Phone</div>
                  <div className="fw-semibold">{user.phone || '-'}</div>
                </Col>

                <Col md="6">
                  <div className="d-flex align-items-center gap-2 text-muted small"><FiShield /> Status</div>
                  <div className="fw-semibold">{user.status || '-'}</div>
                </Col>

                <Col md="6">
                  <div className="d-flex align-items-center gap-2 text-muted small"><FiCalendar /> Created on</div>
                  <div className="fw-semibold">
                    {formatDate(user.createdTime || user.createdAt)}
                  </div>
                </Col>

                <Col md="12">
                  <div className="d-flex align-items-center gap-2 text-muted small"><FiUser /> Roles</div>
                  <div className="fw-semibold">{roles || '-'}</div>
                </Col>

                {user.extraInfo && (
                  <Col md="12">
                    <div className="text-muted small">Additional Info</div>
                    <div className="fw-semibold">{user.extraInfo}</div>
                  </Col>
                )}
              </Row>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Profile