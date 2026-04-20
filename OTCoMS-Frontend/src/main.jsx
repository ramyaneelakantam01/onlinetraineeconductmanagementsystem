import { createRoot } from 'react-dom/client'
import './index.css'
import 'react-toastify/dist/ReactToastify.css'
import App from './App.jsx'
import { ToastProvider } from './components/ToastProvider'
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux'
import store from './store'
import { setAuthToken } from './api/axiosClient'
import { fetchCurrentUser, setUser } from './store/authSlice'
import React from 'react';

const root = createRoot(document.getElementById('root'))

// Initialize auth token and fetch current user if token exists
const token = localStorage.getItem('authToken')
if (token) {
  setAuthToken(token)
  // preload user from localStorage (so UI shows immediately) then refresh from server
  try {
    const stored = localStorage.getItem('user')
    if (stored) {
      const usr = JSON.parse(stored)
      store.dispatch(setUser(usr))
    }
  } catch {
    // ignore
  }
  // dispatch fetchCurrentUser to populate/refresh store
  store.dispatch(fetchCurrentUser())
}

root.render(
  <Provider store={store}>
    <BrowserRouter>
      <ToastProvider>
        <React.Suspense fallback={null}>
          <App />
        </React.Suspense>
      </ToastProvider>
    </BrowserRouter>
  </Provider>,
)
