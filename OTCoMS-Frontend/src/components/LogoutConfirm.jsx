import React from 'react'
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap'

// Reusable logout confirmation modal
const LogoutConfirm = ({ isOpen, toggle, onConfirm }) => {
  return (
    <Modal isOpen={isOpen} toggle={toggle} centered>
      <ModalHeader toggle={toggle}>Confirm Logout</ModalHeader>
      <ModalBody>
        Are you sure you want to Log out?
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={toggle}>Cancel</Button>
        <Button color="danger" onClick={onConfirm}>Logout</Button>
      </ModalFooter>
    </Modal>
  )
}

export default LogoutConfirm
