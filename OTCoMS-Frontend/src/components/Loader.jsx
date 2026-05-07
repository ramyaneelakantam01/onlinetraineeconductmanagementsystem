import React from "react";

const Loader = ({ size = 30, color = "#5497fb", text = "Loading, Please Wait..." }) => {
  const rectStyle = {
    width: 10,
    height: size - 10,
    borderRadius: 3,
    backgroundColor: color,
    animation: "pulse 1.5s ease-in-out infinite",
    transformOrigin: 'bottom',
  };

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5"
      style={{ gap: 8 }}
    >
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={rectStyle}></div>
        <div style={{ ...rectStyle, animationDelay: '0.2s' }}></div>
        <div style={{ ...rectStyle, animationDelay: '0.4s' }}></div>
      </div>

      {/* Keyframes injected inline */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.2); }
        }
      `}</style>

      {text && <span className="medium text-muted" style={{fontWeight:"medium"}}>{text}</span>}
    </div>
  )
}

export default Loader;