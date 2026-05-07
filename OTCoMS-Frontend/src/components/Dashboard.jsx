import { Container, Row, Col, Card, CardBody, CardTitle, Button } from 'reactstrap'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
// icons
import { FiLayers, FiUsers, FiAlertTriangle, FiTag, FiUser, FiFileText, FiEdit3, FiClipboard, FiMail, FiHome } from 'react-icons/fi'

const Dashboard = () => {
  const user = useSelector(state => state.auth?.user)

  const userRoles = (() => {
    if (!user) return []
    const roles = user.roles || []
    return roles.map(r => (typeof r === 'string' ? r : (r && r.roleName) ? r.roleName : null)).filter(Boolean)
  })()

  const hasRole = (r) => userRoles.includes(r)

  const publicItems = [
    { to: '/public/memos', label: 'Acknowledge Memo', icon: <FiMail />, desc: 'View and acknowledge memos', theme: 'violet' },
    { to: '/public/showcause', label: 'Respond to Show-Cause', icon: <FiFileText />, desc: 'Respond to issued show-cause notices', theme: 'cyan' },
  ]

  const adminItems = [
    { to: '/admin/batches', label: 'Batches', icon: <FiLayers />, desc: 'Manage batches', theme: 'blue' },
    { to: '/admin/trainees', label: 'Trainees', icon: <FiUsers />, desc: 'Manage trainee records', theme: 'orange' },
    { to: '/admin/infraction-types', label: 'Infraction Types', icon: <FiAlertTriangle />, desc: 'Manage infraction types', theme: 'red' },
    { to: '/admin/infraction-categories', label: 'Infraction Categories', icon: <FiTag />, desc: 'Manage categories', theme: 'teal' },
    { to: '/admin/users', label: 'Users', icon: <FiUser />, desc: 'Manage user accounts', theme: 'indigo' },
    { to: '/penalties', label: 'Penalty Register', icon: <FiFileText />, desc: 'View and manage penalties', theme: 'pink' },
    { to: '/admin/governance-matrix', label: 'Governance Matrix', icon: <FiClipboard />, desc: 'Governance rules & penalties', theme: 'purple' },
  ]

  const classProctorItems = [
    { to: '/infractions/add', label: 'Record Infraction', icon: <FiEdit3 />, desc: 'Create an infraction', theme: 'green' },
    { to: '/infractions/my', label: 'My Infractions', icon: <FiClipboard />, desc: 'View infractions you recorded', theme: 'cyan' },
  ]

  const courseProctorItems = [
    { to: '/penalties', label: 'Penalty Register', icon: <FiFileText />, desc: 'View and manage penalties', theme: 'pink' }
  ]

  const traineeItems = [
    { to: '/infraction/my', label: 'My Infractions', icon: <FiClipboard />, desc: 'View infractions against you', theme: 'cyan' },
    { to: '/profile', label: 'Profile', icon: <FiHome />, desc: 'View your profile', theme: 'indigo' },
  ]

  // Build accessible items
  let items = []
  if (!user) {
    // not logged in: show public actions
    items = [...publicItems]
  } else {
    // logged in: show role specific items only
    if (hasRole('ADMIN')) items = items.concat(adminItems)
    if (hasRole('CLASS_PROCTOR')) items = items.concat(classProctorItems)
    if (hasRole('COURSE_PROCTOR')) items = items.concat(courseProctorItems)
    if (hasRole('TRAINEE')) items = items.concat(traineeItems)
  }

  const themeClass = (t) => `dash-card dash-${t || 'blue'}`

  return (
    <Container className="py-4">
      <div className="mb-4 d-flex align-items-center justify-content-between">
        <h3 className="mb-0">Dashboard</h3>
        <div className="text-muted">Welcome<strong>{user && user.name ? `, ${user.name}` : ''}</strong></div>
      </div>

      <Row className="g-3">
        {items.map(it => (
          <Col key={it.to} xs={12} sm={6} lg={4}>
            <Card className={themeClass(it.theme)}>
              <CardBody className="d-flex flex-column text-white h-100">
                <div className="d-flex align-items-start gap-3">
                  <div className="dash-icon me-2">{it.icon}</div>
                  <div>
                    <CardTitle tag="h6" className="mb-1 text-white">{it.label}</CardTitle>
                    <div className="small text-white-80">{it.desc}</div>
                  </div>
                </div>

                <div className="mt-auto d-flex justify-content-end">
                  <Button color="light" tag={Link} to={it.to} className="text-decoration-none btn-sm">Open ➜</Button>
                </div>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  )
}

export default Dashboard
