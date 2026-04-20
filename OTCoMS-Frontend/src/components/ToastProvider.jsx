import React, { createContext, useContext, useCallback } from 'react'
import { ToastContainer, toast } from 'react-toastify'

// Adapter context to keep the same API used across the app: { push, remove }
const ToastContext = createContext(null)

export const ToastProvider = ({ children }) => {
  const push = useCallback(({ color = 'info', title, message, timeout = 1000 }) => {
    // react-toastify accepts JSX, make compact content with title+message
    const content = (
      <div>
        {title && <div style={{ fontWeight: 600 }}>{title}</div>}
        <div className="small text-wrap" style={{ marginTop: title ? 6 : 0 }}>{message}</div>
      </div>
    )

    const opts = { autoClose: timeout === 0 ? false : timeout, pauseOnHover: true, closeOnClick: true }

    switch (color) {
      case 'success': return toast.success(content, opts)
      case 'danger': return toast.error(content, opts)
      case 'warning': return toast.warning(content, opts)
      default: return toast.info(content, opts)
    }
  }, [])

  const remove = useCallback((id) => toast.dismiss(id), [])

  return (
    <ToastContext.Provider value={{ push, remove }}>
      {children}
      {/* ToastContainer rendered once at root — styling via react-toastify CSS */}
      <ToastContainer position="top-right" newestOnTop={true} closeButton={true} />
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export default ToastProvider
