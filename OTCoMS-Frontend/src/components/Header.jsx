import React, { useState } from 'react'
import {
  Navbar,
  NavbarBrand,
  Nav,
  NavItem,
  NavLink,
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  Button,
} from 'reactstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from '../store/authSlice'
import LogoutConfirm from './LogoutConfirm'
import { useToast } from './ToastProvider'

const Header = ({ brand = 'OTCoMS', toggleSidebar = () => {} }) => {
  // local toast replaced by global toast provider
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const toast = useToast()
  // role not needed in header; keep minimal header links and account dropdown
  const _role = (() => {
    if (!user) return 'GUEST'
    const roles = user.roles || []
    if (roles.length && typeof roles[0] === 'string') return roles[0]
    if (roles.length && roles[0].roleName) return roles[0].roleName
    return 'GUEST'
  })()

  return (
    <>
      <Navbar expand="md" className="fixed-top mb-4 py-3 header-fixed" style={{ background: 'linear-gradient(90deg,#0a58ca,#267bfa)' }} dark>
        <div className="container">{
          /* Use container to keep header aligned with app content */
        }
            <div className="d-flex align-items-center w-100">
              <div className="d-flex align-items-center">
                <Button color="light" className="me-2 px-2 py-1" onClick={toggleSidebar} aria-label="Open menu">☰</Button>
                <NavbarBrand tag={Link} to="/" className="text-white fw-bold fs-5">{brand}</NavbarBrand>
              </div>

              <div className="ms-auto d-flex align-items-center">
                <Nav navbar className="me-3">
                  <NavItem>
                    <NavLink tag={Link} to="/" className="text-white fw-semibold">Home</NavLink>
                  </NavItem>
                </Nav>
            {user ? (
              <UncontrolledDropdown inNavbar>
                  <DropdownToggle nav caret className="text-white fw-semibold d-flex align-items-center">
                    <span className="header-avatar me-2">{(user.name || user.email || 'U').charAt(0).toUpperCase()}</span>
                    <span className="d-none d-md-inline">{user.name || user.email || 'Account'}</span>
                  </DropdownToggle>
                <DropdownMenu end>
                  <DropdownItem tag={Link} to="/profile">Profile</DropdownItem>
                  <DropdownItem tag={Link} to="/dashboard">Dashboard</DropdownItem>
                  <DropdownItem divider />
                  <DropdownItem onClick={() => setShowLogoutModal(true)}>Logout</DropdownItem>
                </DropdownMenu>
              </UncontrolledDropdown>
            ) : (
            <Nav className="nav">
                <NavItem>
                    <Button color="outline-light" tag={Link} to="/login" className="px-3">
                    Login
                    </Button>
                </NavItem>
            </Nav>
            )}
          </div>
        </div>
      </div>
    </Navbar>
    {/* spacer to offset the fixed header height so page content isn't overlapped */}
    <div className="fixed-header-spacer" />

      {/* toastify is used globally via ToastProvider */}

      <LogoutConfirm
        isOpen={showLogoutModal}
        toggle={() => setShowLogoutModal(false)}
          onConfirm={async () => {
            setShowLogoutModal(false)
            await dispatch(logoutUser())
            // const msg = result?.payload?.message || 'You have been logged out.'
            // use global toast (react-toastify wrapper)
            toast.push({ color: 'success', title: 'Logged out', message: 'You have been logged out.' })
            // navigate away immediately — toast will persist based on autoClose
            navigate('/login')
          }}
      />
    </>
  )
}

export default Header


// import React, { useState } from 'react'
// import {
//   Navbar,
//   NavbarBrand,
//   Nav,
//   NavItem,
//   NavLink,
//   UncontrolledDropdown,
//   DropdownToggle,
//   DropdownMenu,
//   DropdownItem,
//   Button,
// } from 'reactstrap'
// import { Link, useNavigate } from 'react-router-dom'
// import { useSelector, useDispatch } from 'react-redux'
// import { logoutUser } from '../store/authSlice'
// import LogoutConfirm from './LogoutConfirm'
// import { useToast } from './ToastProvider'

// const Header = ({ brand = 'OTCoMS', toggleSidebar = () => {} }) => {
//   const [showLogoutModal, setShowLogoutModal] = useState(false)

//   const dispatch = useDispatch()
//   const navigate = useNavigate()
//   const user = useSelector((state) => state.auth.user)
//   const toast = useToast()

//   const _role = (() => {
//     if (!user) return 'GUEST'
//     const roles = user.roles || []
//     if (roles.length && typeof roles[0] === 'string') return roles[0]
//     if (roles.length && roles[0].roleName) return roles[0].roleName
//     return 'GUEST'
//   })()

//   return (
//     <>
//       {/* HEADER */}
//       <Navbar
//         expand="md"
//         light
//         className="fixed-top py-2 shadow-sm"
//         style={{
//           backgroundColor: "#ffffff",
//           borderBottom: "1px solid rgba(0,0,0,0.05)",
//         }}
//       >
//         <div className="container d-flex align-items-center">

//           {/* LEFT SIDE */}
//           <div className="d-flex align-items-center">
//             <Button
//               color="light"
//               className="me-2 px-2 py-1 border"
//               style={{ borderRadius: "8px" }}
//               onClick={toggleSidebar}
//               aria-label="Open menu"
//             >
//               ☰
//             </Button>

//             <NavbarBrand
//               tag={Link}
//               to="/"
//               style={{
//                 fontWeight: "700",
//                 color: "#1f2937",
//                 fontSize: "1.25rem",
//               }}
//             >
//               {brand}
//             </NavbarBrand>
//           </div>

//           {/* RIGHT SIDE */}
//           <div className="ms-auto d-flex align-items-center">

//             <Nav navbar className="me-3">
//               <NavItem>
//                 <NavLink
//                   tag={Link}
//                   to="/"
//                   style={{
//                     color: "#374151",
//                     fontWeight: 500,
//                     fontSize: "0.95rem",
//                   }}
//                 >
//                   Home
//                 </NavLink>
//               </NavItem>
//             </Nav>

//             {/* USER LOGIN STATE */}
//             {user ? (
//               <UncontrolledDropdown inNavbar>
//                 <DropdownToggle
//                   nav
//                   caret
//                   className="d-flex align-items-center"
//                   style={{
//                     color: "#374151",
//                     fontWeight: 500,
//                   }}
//                 >
//                   <div
//                     className="me-2 d-flex align-items-center justify-content-center"
//                     style={{
//                       width: "34px",
//                       height: "34px",
//                       borderRadius: "50%",
//                       background: "#e5e7eb",
//                       color: "#111827",
//                       fontWeight: "600",
//                     }}
//                   >
//                     {(user.name || user.email || "U").charAt(0).toUpperCase()}
//                   </div>

//                   <span className="d-none d-md-inline">
//                     {user.name || user.email || "Account"}
//                   </span>
//                 </DropdownToggle>

//                 <DropdownMenu end style={{ minWidth: "180px" }}>
//                   <DropdownItem tag={Link} to="/profile">
//                     Profile
//                   </DropdownItem>
//                   <DropdownItem tag={Link} to="/dashboard">
//                     Dashboard
//                   </DropdownItem>
//                   <DropdownItem divider />

//                   <DropdownItem onClick={() => setShowLogoutModal(true)}>
//                     Logout
//                   </DropdownItem>
//                 </DropdownMenu>
//               </UncontrolledDropdown>
//             ) : (
//               <Button
//                 color="primary"
//                 outline
//                 tag={Link}
//                 to="/login"
//                 className="px-3"
//                 style={{ borderRadius: "8px" }}
//               >
//                 Login
//               </Button>
//             )}
//           </div>

//         </div>
//       </Navbar>

//       {/* Spacer so content does not hide under fixed header */}
//       <div style={{ height: "72px" }} />

//       {/* LOGOUT MODAL */}
//       <LogoutConfirm
//         isOpen={showLogoutModal}
//         toggle={() => setShowLogoutModal(false)}
//         onConfirm={async () => {
//           setShowLogoutModal(false)
//           await dispatch(logoutUser())

//           toast.push({
//             color: "success",
//             title: "Logged out",
//             message: "You have been logged out.",
//           })

//           navigate('/login')
//         }}
//       />
//     </>
//   )
// }

// export default Header