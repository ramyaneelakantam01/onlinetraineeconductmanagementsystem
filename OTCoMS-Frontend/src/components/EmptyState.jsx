import React from 'react'
import { Card, CardBody } from 'reactstrap'
import { FaRegFolderOpen } from 'react-icons/fa'

const EmptyState = ({ title = 'No data found', message = 'Nothing to display here.', icon: Icon = FaRegFolderOpen }) => {
  return (
    <Card className="text-center border-0 mt-4">
      <CardBody className="py-2 text-muted">
        <div className="mb-3" style={{ fontSize: 48 }}>
          <Icon />
        </div>
        <h5 className="mb-2">{title}</h5>
        <div>{message}</div>
      </CardBody>
    </Card>
  )
}

export default EmptyState
