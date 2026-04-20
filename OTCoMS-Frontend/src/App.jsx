import './App.css'
import { Routes, Route } from "react-router-dom";

import Footer from './components/Footer'
import HomePage from './components/HomePage'
import Login from './components/Login'
import Profile from './components/Profile'
import PrivateRoute from './components/PrivateRoute'
import BatchList from './components/BatchList'
import BatchForm from './components/BatchForm'
import UserList from './components/UserList'
import UserForm from './components/UserForm'
import TraineeList from './components/TraineeList'
import TraineeForm from './components/TraineeForm'
import InfractionTypeList from './components/InfractionTypeList'
import InfractionTypeForm from './components/InfractionTypeForm'
import InfractionCategoryList from './components/InfractionCategoryList'
import InfractionCategoryForm from './components/InfractionCategoryForm'
import GovernanceMatrixList from './components/GovernanceMatrixList'
import GovernanceMatrixForm from './components/GovernanceMatrixForm'
import InfractionForm from './components/InfractionForm'
import MyInfractions from './components/MyInfractions'
import PenaltyRegister from './components/PenaltyRegister'
import AcknowledgeMemo from './components/AcknowledgeMemo'
import ShowCauseResponse from './components/ShowCauseResponse'
import Dashboard from './components/Dashboard'
import Header from './components/Header';
import Sidebar from './components/Sidebar'
import NotFound from './components/NotFound'
import React from 'react'

function App() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  const toggleSidebar = () => setSidebarOpen(s => !s)

  return (
    <>
      {/* Always visible */}
      <Header toggleSidebar={toggleSidebar} />

      {/* Sidebar offcanvas (controlled by header) */}
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />

      {/* Page Routes */}
      <div className="container">
        <div className="row">
          <div className="col-12">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

              {/* Admin Batches */}
              <Route path="/admin/batches" element={<PrivateRoute roles={["ADMIN"]}><BatchList /></PrivateRoute>} />
              <Route path="/admin/batches/create" element={<PrivateRoute roles={["ADMIN"]}><BatchForm /></PrivateRoute>} />
              <Route path="/admin/batches/:id/edit" element={<PrivateRoute roles={["ADMIN"]}><BatchForm /></PrivateRoute>} />
              <Route path="/admin/users" element={<PrivateRoute roles={["ADMIN"]}><UserList/></PrivateRoute>} />
              <Route path="/admin/users/create" element={<PrivateRoute roles={["ADMIN"]}><UserForm/></PrivateRoute>} />
              <Route path="/admin/users/:id/edit" element={<PrivateRoute roles={["ADMIN"]}><UserForm/></PrivateRoute>} />
              <Route path="/admin/trainees" element={<PrivateRoute roles={["ADMIN"]}><TraineeList/></PrivateRoute>} />
              <Route path="/admin/trainees/create" element={<PrivateRoute roles={["ADMIN"]}><TraineeForm/></PrivateRoute>} />
              <Route path="/admin/trainees/:id/edit" element={<PrivateRoute roles={["ADMIN"]}><TraineeForm/></PrivateRoute>} />
              <Route path="/admin/infraction-types" element={<PrivateRoute roles={["ADMIN"]}><InfractionTypeList/></PrivateRoute>} />
              <Route path="/admin/infraction-types/create" element={<PrivateRoute roles={["ADMIN"]}><InfractionTypeForm/></PrivateRoute>} />
              <Route path="/admin/infraction-categories" element={<PrivateRoute roles={["ADMIN"]}><InfractionCategoryList/></PrivateRoute>} />
              <Route path="/admin/infraction-categories/create" element={<PrivateRoute roles={["ADMIN"]}><InfractionCategoryForm/></PrivateRoute>} />
              <Route path="/admin/governance-matrix" element={<PrivateRoute roles={["ADMIN"]}><GovernanceMatrixList/></PrivateRoute>} />
              <Route path="/admin/governance-matrix/create" element={<PrivateRoute roles={["ADMIN"]}><GovernanceMatrixForm/></PrivateRoute>} />
              <Route path="/admin/governance-matrix/:id/edit" element={<PrivateRoute roles={["ADMIN"]}><GovernanceMatrixForm/></PrivateRoute>} />
              <Route path="/infractions/add" element={<PrivateRoute roles={["CLASS_PROCTOR"]}><InfractionForm/></PrivateRoute>} />
              <Route path="/infractions/my" element={<PrivateRoute roles={["CLASS_PROCTOR"]}><MyInfractions/></PrivateRoute>} />
              <Route path="/penalties" element={<PrivateRoute roles={["COURSE_PROCTOR","ADMIN"]}><PenaltyRegister/></PrivateRoute>} />
              {/* Public pages (accessible without login) */}
              <Route path="/public/memos" element={<AcknowledgeMemo />} />
              <Route path="/public/showcause" element={<ShowCauseResponse />} />
              <Route path="/dashboard" element={<PrivateRoute><Dashboard/></PrivateRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
      </div>

      {/* Always visible */}
      <Footer />
    </>
  );
}

export default App;