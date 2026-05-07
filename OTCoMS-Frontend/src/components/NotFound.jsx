import React from 'react'
import { Container, Row, Col, Button } from 'reactstrap'
import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} className="text-center">
          <h1 className="display-4">404</h1>
          <p className="lead">Sorry — the page you were looking for doesn't exist.</p>
          <div className="mt-4">
            <Button color="primary" tag={Link} to="/">Go to Home</Button>
            <Button color="secondary" tag={Link} to="/" className="ms-2">Return</Button>
          </div>
        </Col>
      </Row>
    </Container>
  )
}

export default NotFound