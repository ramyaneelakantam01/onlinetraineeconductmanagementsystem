import React, { useState } from 'react'
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Alert,
  Spinner,
} from 'reactstrap'
import api from '../api/axiosClient'
import { useDispatch, useSelector } from 'react-redux'
import { setToken, fetchCurrentUser, setUser } from '../store/authSlice'
import { useNavigate, Link } from 'react-router-dom'
import Loader from './Loader'
import { useEffect } from 'react'
import { useToast } from './ToastProvider'
import './Form.css'
import { FiMail, FiLock, FiLogIn, FiUser } from 'react-icons/fi'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const toast = useToast()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)

  useEffect(() => {
    if (user) {
      // If already logged in, redirect to dashboard
      navigate('/dashboard')
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!email || !password) {
      const msg = 'Please provide both email and password.'
      setError(msg)
      toast.push({ color: 'warning', title: 'Validation', message: msg })
      return
    }

    setLoading(true)
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
      })

      if (res?.data?.success) {
        const { data } = res.data
        // store token via redux and fetch authenticated user details
        await dispatch(setToken(data.token))
        const resultAction = await dispatch(fetchCurrentUser())

        // If fetching full profile failed, fall back to minimal user from login response
        if (fetchCurrentUser.fulfilled.match(resultAction)) {
          // success; store already set by thunk
        } else {
          const minimalUser = {
            userId: data.userId,
            email: data.email,
            roles: data.roles || [],
          }
          dispatch(setUser(minimalUser))
          console.warn('fetchCurrentUser failed; using minimal login data for UI.')
        }

        // After login go to dashboard
        toast.push({ color: 'success', title: 'Logged in', message: 'Welcome back' })
        navigate('/dashboard')
      } else {
        const msg = res?.data?.message || 'Login failed'
        setError(msg)
        toast.push({ color: 'danger', title: 'Login failed', message: msg })
      }
    } catch (err) {
        const msg = err?.response?.data?.message || err.message || 'Login failed'
        setError(msg)
        toast.push({ color: 'danger', title: 'Login error', message: msg })
    } finally {
        setLoading(false)
    }
  }

  return (
    <div style={{ background: 'white', padding: '2rem 0' }}>
      <style>{`
        .login-card {
          border: none;
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          backdrop-filter: blur(10px);
          background: rgba(255, 255, 255, 0.95);
          margin: 0 auto;
          max-width: 1200px;
        }
        .login-left {
          background: linear-gradient(135deg, #0d6efd 0%, #495057 100%);
          position: relative;
        }
        .login-left::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('/images/Login.png') center/contain no-repeat;
          opacity: 0.1;
        }
        .login-left > * {
          position: relative;
          z-index: 1;
        }
        .login-brand {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 1rem;
          background: linear-gradient(45deg, #ffffff, #e9ecef);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .login-subtitle {
          font-size: 1.2rem;
          font-weight: 500;
          margin-bottom: 1.5rem;
          opacity: 0.9;
        }
        .login-desc {
          font-size: 1rem;
          line-height: 1.6;
          opacity: 0.8;
        }
        .form-group-wrapper {
          margin-bottom: 1.5rem;
          position: relative;
        }
        .form-label {
          font-weight: 600;
          color: #495057;
          margin-bottom: 0.5rem;
          display: block;
        }
        .input-with-icon {
          position: relative;
        }
        .input-with-icon .form-control {
          padding-left: 3rem;
          border: 2px solid #dee2e6;
          border-radius: 10px;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.8);
        }
        .input-with-icon .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
          background: white;
        }
        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #6c757d;
          z-index: 1;
        }
        .form-button {
          border-radius: 50px;
          font-weight: 600;
          padding: 0.75rem 2rem;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .form-button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: left 0.5s;
        }
        .form-button:hover::before {
          left: 100%;
        }
        .form-button-primary {
          background: linear-gradient(45deg, #0d6efd, #6c757d);
          border: none;
        }
        .form-button-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(13, 110, 253, 0.3);
        }
        .login-footer {
          text-align: center;
          margin-top: 2rem;
          padding-top: 1rem;
          border-top: 1px solid #dee2e6;
          color: #6c757d;
          font-size: 0.9rem;
        }
        .mobile-header {
          animation: fadeInUp 0.8s ease-out;
        }
        .login-form {
          animation: fadeInUp 0.8s ease-out 0.2s both;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 767.98px) {
          .login-card {
            border-radius: 15px;
            margin: 1rem;
          }
          .login-left {
            min-height: 200px;
          }
        }
      `}</style>

      <Container fluid>
        <Row className="justify-content-center">
          <Col xs="12">
            <Card className="login-card">
              <CardBody className="p-0">
                <div className="row g-0">
                  <div className="col-md-6 login-left d-none d-md-flex flex-column justify-content-center align-items-center text-white p-4">
                    <div className="text-center">
                      <FiUser size={75} className="mb-3" style={{ opacity: 0.9 }} />
                      <div className="login-brand">OTCoMS</div>
                      <div className="login-subtitle">Online Trainee Conduct Management System</div>
                      <p className="login-desc">
                        Secure platform for managing trainee infractions, penalties, and counselling processes with role-based access.
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6 login-right p-4 p-md-5">
                    {error && (
                      <Alert color="danger" className="mb-4 border-0 shadow-sm" style={{ borderRadius: '10px' }}>
                        {error}
                      </Alert>
                    )}

                    <div className="text-center mb-4 d-md-none mobile-header">
                      <div className="mx-auto mb-3 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: 80, height: 80, background: 'linear-gradient(45deg, #0d6efd, #6c757d)', color: 'white' }}>
                        <FiLogIn size={40} />
                      </div>
                      <h3 className="mb-2 fw-bold" style={{ color: '#0d6efd' }}>Welcome Back</h3>
                      <p className="text-muted mb-0">Sign in to access your OTCoMS dashboard</p>
                    </div>

                    <Form onSubmit={handleSubmit} className="login-form">
                      <FormGroup className="form-group-wrapper">
                        <Label for="email" className="form-label">Email Address</Label>
                        <div className="input-with-icon w-100">
                          <FiMail className="input-icon" size={18} />
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            autoFocus
                            autoComplete="username"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="form-control w-100"
                          />
                        </div>
                      </FormGroup>

                      <FormGroup className="form-group-wrapper">
                        <Label for="password" className="form-label">Password</Label>
                        <div className="input-with-icon w-100">
                          <FiLock className="input-icon" size={18} />
                          <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="form-control w-100"
                          />
                        </div>
                      </FormGroup>

                      <div className="d-grid mt-4">
                        <Button
                          color="primary"
                          size="md"
                          className="form-button form-button-primary w-100"
                          type="submit"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Spinner color="light" size="sm" className="me-2" />
                              Logging In...
                            </>
                          ) : (
                            <>
                              <FiLogIn className="me-2" />
                              Login
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="text-center mt-3">
                        <Link to="/forgot-password" className="text-decoration-none" style={{ color: '#0d6efd', fontSize: '0.9rem' }}>
                          Forgot your password?
                        </Link>
                      </div>
                    </Form>

                    <div className="login-footer">
                      Registration is by Admin only. Please contact your administrator to create an account.
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Login
