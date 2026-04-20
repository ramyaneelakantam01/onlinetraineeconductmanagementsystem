import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Container,
  Row,
  Col,
  Button,
  Card,
  CardBody,
  CardTitle,
  CardText,
} from 'reactstrap'
import { FiShield, FiSettings, FiUsers, FiCheckCircle, FiArrowRight } from 'react-icons/fi'

const HomePage = () => {
  const user = useSelector(state => state.auth?.user)
  const isLoggedIn = Boolean(user)
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoggedIn) {
      // If a logged-in user lands on the public home page, send them to dashboard
      navigate('/dashboard', { replace: true })
    }
  // only run when login status changes
  }, [isLoggedIn, navigate])

  return (
    <div style={{
      background: 'white',
      minHeight: '100vh',
      color: '#495057'
    }}>
      <style>{`
        .hero-title {
          animation: fadeInUp 1s ease-out;
          background: linear-gradient(45deg, #0d6efd, #6c757d);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-subtitle {
          animation: fadeInUp 1s ease-out 0.2s both;
        }
        .hero-buttons {
          animation: fadeInUp 1s ease-out 0.4s both;
        }
        .feature-card {
          transition: all 0.3s ease;
          border: 1px solid #dee2e6;
          background: white;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }
        .feature-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        .feature-icon {
          color: #0d6efd;
          margin-bottom: 1rem;
        }
        .step-card {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 15px;
          padding: 2rem;
          text-align: center;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          animation: fadeInUp 0.8s ease-out both;
          height: 260px;
          display: flex;
          flex-direction: column;
          justify-content: start;
        }
        .step-number {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: linear-gradient(45deg, #0d6efd, #6c757d);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          margin: 0 auto 1rem;
        }
        .cta-section {
          background: linear-gradient(135deg, #0d6efd, #495057);
          color: white;
          padding: 4rem 0;
          text-align: center;
        }
        .animate-button {
          animation: fadeInUp 0.6s ease-out forwards;
        }
      `}</style>

      {/* ====================== HERO SECTION ====================== */}
      <Container fluid className="py-5">
        <Row className="align-items-center min-vh-75">
          <Col lg={8} className="mx-auto text-center">
            <h1 className="fw-bold hero-title mb-4" style={{ fontSize: '2rem' }}>
              OTCoMS — Online Trainee Conduct Management System
            </h1>
            <p className="lead hero-subtitle mb-4" style={{ fontSize: '1.2rem', lineHeight: '1.6' }}>
              Empowering institutions with a secure, transparent platform for managing trainee conduct,
              infractions, and counselling processes through automated workflows and role-based access.
            </p>
            <div className="hero-buttons">
              {isLoggedIn ? (
                <Button
                  color="primary"
                  size="md"
                  tag={Link}
                  to="/dashboard"
                  className="me-3 px-4 py-3"
                  style={{ borderRadius: '50px', fontWeight: '600' }}
                >
                  <FiArrowRight className="me-2" />
                  Go to Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    color="primary"
                    size="md"
                    tag={Link}
                    to="/login"
                    className="me-3 px-4 py-3"
                    style={{ borderRadius: '50px', fontWeight: '600' }}
                  >
                    <FiUsers className="me-2" />
                    Login
                  </Button>
                  {/* <Button
                    outline
                    color="primary"
                    size="md"
                    tag={Link}
                    to="/login"
                    className="px-4 py-3"
                    style={{ borderRadius: '50px', fontWeight: '600' }}
                  >
                    Get Started
                  </Button> */}
                </>
              )}
            </div>
            <div className="mt-4 d-flex justify-content-center gap-3 flex-wrap">
              <Button
                outline
                color="primary"
                size="md"
                tag={Link}
                to="/public/memos"
                className="px-4 py-3 animate-button"
                style={{ borderRadius: '50px', fontWeight: '600', animationDelay: '0.8s' }}
              >
                Acknowledge Memo
              </Button>
              <Button
                outline
                color="primary"
                size="md"
                tag={Link}
                to="/public/showcause"
                className="px-4 py-3 animate-button"
                style={{ borderRadius: '50px', fontWeight: '600', animationDelay: '1s' }}
              >
                Respond to Show-Cause
              </Button>
            </div>
          </Col>
        </Row>
      </Container>

      {/* ====================== FEATURES SECTION ====================== */}
      <Container className="py-5">
        <Row className="text-center mb-5">
          <Col>
            <h2 className="fw-bold mb-3" style={{ fontSize: '2rem', color: '#0d6efd' }}>Core Features</h2>
            <p className="text-muted" style={{ fontSize: '1.1rem' }}>
              Comprehensive tools designed for efficient conduct management
            </p>
          </Col>
        </Row>
        <Row className="g-4">
          <Col md={4}>
            <Card className="h-100 feature-card">
              <CardBody className="text-center p-4">
                <FiShield size={48} className="feature-icon" />
                <CardTitle tag="h5" className="fw-bold mb-3">Governance Matrix</CardTitle>
                <CardText className="text-muted">
                  Define structured rules that automatically map infractions to appropriate penalties,
                  ensuring consistency and fairness in conduct management.
                </CardText>
              </CardBody>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 feature-card">
              <CardBody className="text-center p-4">
                <FiSettings size={48} className="feature-icon" />
                <CardTitle tag="h5" className="fw-bold mb-3">Automated Workflows</CardTitle>
                <CardText className="text-muted">
                  Streamline the process with automatic generation of memos, show-cause notices,
                  counselling sessions, and penalty tracking.
                </CardText>
              </CardBody>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="h-100 feature-card">
              <CardBody className="text-center p-4">
                <FiUsers size={48} className="feature-icon" />
                <CardTitle tag="h5" className="fw-bold mb-3">Role-Based Access</CardTitle>
                <CardText className="text-muted">
                  Secure platform with controlled permissions for Admins, Proctors, and Trainees,
                  ensuring data privacy and appropriate access levels.
                </CardText>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* ====================== HOW IT WORKS ====================== */}
      <Container className="py-5">
        <Row className="text-center mb-5">
          <Col>
            <h2 className="fw-bold mb-3" style={{ fontSize: '2rem', color: '#0d6efd' }}>How It Works</h2>
            <p className="text-muted" style={{ fontSize: '1.1rem' }}>
              Simple, structured process from infraction to resolution
            </p>
          </Col>
        </Row>
        <Row className="g-4">
          <Col md={3}>
            <div className="step-card" style={{ animationDelay: '0s' }}>
              <div className="step-number">1</div>
              <h6 className="fw-bold mb-2">Record Infraction</h6>
              <p className="text-muted small mb-0">
                Class Proctors document trainee infractions with detailed information
              </p>
            </div>
          </Col>
          <Col md={3}>
            <div className="step-card" style={{ animationDelay: '0.2s' }}>
              <div className="step-number">2</div>
              <h6 className="fw-bold mb-2">Auto-Generate Penalties</h6>
              <p className="text-muted small mb-0">
                System applies governance rules to determine appropriate penalties
              </p>
            </div>
          </Col>
          <Col md={3}>
            <div className="step-card" style={{ animationDelay: '0.4s' }}>
              <div className="step-number">3</div>
              <h6 className="fw-bold mb-2">Issue Notices</h6>
              <p className="text-muted small mb-0">
                Automatic memos and show-cause notices are sent to trainees
              </p>
            </div>
          </Col>
          <Col md={3}>
            <div className="step-card" style={{ animationDelay: '0.6s' }}>
              <div className="step-number">4</div>
              <h6 className="fw-bold mb-2">Resolution</h6>
              <p className="text-muted small mb-0">
                Trainees respond, counselling occurs, and penalties are closed
              </p>
            </div>
          </Col>
        </Row>
      </Container>

      {/* ====================== CALL TO ACTION ====================== */}
      <div className="cta-section">
        <Container>
          <Row className="justify-content-center">
            <Col lg={8} className="text-center">
              <h3 className="fw-bold mb-3" style={{ fontSize: '1.8rem' }}>Ready to Streamline Conduct Management?</h3>
              <p className="mb-4" style={{ fontSize: '1.1rem' }}>
                Join institutions already using OTCoMS for efficient, transparent trainee conduct processes.
              </p>
              {!isLoggedIn && (
                <Button
                  color="light"
                  size="md"
                  tag={Link}
                  to="/login"
                  className="px-4 py-3 animate-button"
                  style={{ borderRadius: '50px', fontWeight: '600', color: '#0d6efd', animationDelay: '0.2s' }}
                >
                  <FiCheckCircle className="me-2" />
                  Get Started Today
                </Button>
              )}
            </Col>
          </Row>
        </Container>
      </div>

    </div>
  )
}

export default HomePage;