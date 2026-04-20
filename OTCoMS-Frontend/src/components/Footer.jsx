import React from 'react'
import { useSelector } from 'react-redux'
import { Container, Row, Col, Nav, NavItem, NavLink } from 'reactstrap'
import { Link } from 'react-router-dom'
import { FiMail, FiPhone, FiHome, FiUser, FiFileText } from 'react-icons/fi'

const Footer = ({ company = '10000 coders' }) => {
  const user = useSelector(state => state.auth?.user)
  const currentYear = new Date().getFullYear()

  const quickLinks = [
    { to: '/', icon: <FiHome size={16} />, label: 'Home' },
    ...(user ? [{ to: '/dashboard', icon: <FiUser size={16} />, label: 'Dashboard' }] : [{ to: '/login', icon: <FiUser size={16} />, label: 'Login' }]),
    { to: '/public/memos', icon: <FiFileText size={16} />, label: 'Acknowledge Memo' },
    { to: '/public/showcause', icon: <FiFileText size={16} />, label: 'Respond to Show-Cause' },
  ]

  return (
    <footer className='mt-5' style={{ background: 'linear-gradient(0deg, #ffffff , #e4e4e4 )', color: '#000000', borderTop: '2px solid #dfdfdf', width: '100%', margin: 0, padding: 0 }}>
      <style>{`
        .footer-link:hover {
          color: #0d6efd !important;
          transform: translateX(4px) scale(1.05);
          transition: all 0.3s ease;
        }
        .footer-brand {
          position: relative;
        }
        .footer-brand::after {
          content: '';
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 50px;
          height: 3px;
          background: linear-gradient(90deg, #0d6efd, #6c757d);
          border-radius: 2px;
        }
        .footer-section {
          background: rgba(255, 255, 255, 0.872);
          border-radius: 5px;
          padding: 20px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .animate-link {
          opacity: 1;
        }
      `}</style>
      {/* Main Footer */}
      <Container className="py-5">
        <Row className="gy-4 text-center text-md-start">

          {/* Brand Section - Wider */}
          <Col md="5" className="text-center text-md-start footer-section">
            <h5 className="fw-bold mb-3" style={{ color: '#0d6efd', letterSpacing: 0.5 }}>{company}</h5>
            <p className="text-muted" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
              OTCoMS — Online Trainee Conduct Management System.<br />
              Empowering institutions with secure, transparent management of trainee conduct, infractions, and counselling processes.
            </p>
          </Col>

          {/* Quick Links */}
          <Col md="3" className="text-center text-md-start footer-section">
            <h6 className="fw-bold mb-3" style={{ color: '#0d6efd' }}>Quick Links</h6>
            <Nav vertical className="gap-2 p-0">
              {quickLinks.map((link, index) => (
                <NavItem key={link.to}>
                  <NavLink
                    tag={Link}
                    to={link.to}
                    className="px-0 py-2 text-decoration-none d-flex align-items-center gap-2 footer-link animate-link"
                    style={{ color: 'black', animationDelay: `${index * 0.1}s` }}
                  >
                    {link.icon} {link.label}
                  </NavLink>
                </NavItem>
              ))}
            </Nav>
          </Col>

          {/* Contact */}
          <Col md="4" className="text-center text-md-start footer-section">
            <h6 className="fw-bold mb-3" style={{ color: '#0d6efd' }}>Contact Us</h6>

            <p className="mb-2" style={{ fontSize: '0.95rem' }}>
              <FiMail size={16} className="me-2" style={{ color: '#0d6efd' }} />
              Email:{" "}
              <a href="mailto:ramyaneelakantam308@gmail.com" className="text-decoration-none" style={{ color: '#0d6efd' }}>
                ramyaneelakantam308@gmail.com
              </a>
            </p>

            <p className="mb-0" style={{ fontSize: '0.95rem' }}>
              <FiPhone size={16} className="me-2" style={{ color: '#0d6efd' }} />
              Phone:{" "}
              <a href="tel:+8688996760" className="text-decoration-none" style={{ color: '#0d6efd' }}>
                8688996760
              </a>
            </p>
          </Col>

        </Row>
      </Container>

      {/* Bottom Bar */}
      <div style={{ background: 'linear-gradient(180deg, #ffffff , #ececec )', color: '#000000', borderTop: '2px solid #ffffff' }}>
        <Container className="py-3">
          <Row className="align-items-center">
            <Col md="6" className="text-center text-md-start">
              <small className="text-muted">
                © {currentYear} {company}. All rights reserved.
              </small>
            </Col>
            <Col md="6" className="text-center text-md-end mt-2 mt-md-0">
              <small className="text-muted">
                <Link to="/privacy" className="text-decoration-none me-3" style={{ color: '#6c757d' }}>Privacy Policy</Link>
                <Link to="/terms" className="text-decoration-none" style={{ color: '#6c757d' }}>Terms of Service</Link>
              </small>
            </Col>
          </Row>
        </Container>
      </div>
    </footer>
  )
}

export default Footer