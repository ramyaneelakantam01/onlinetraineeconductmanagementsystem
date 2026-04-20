import React from "react";
import { Link } from "react-router-dom";

const AccessDenied = () => {
  return (
    <div 
      className="d-flex justify-content-center align-items-center" 
      style={{ height: "100vh" }}
    >
      <div 
        className="text-center p-5 shadow rounded" 
        style={{ background: "white", maxWidth: "450px" }}
      >
        <img
          src="https://cdn-icons-png.flaticon.com/512/753/753345.png"
          alt="Access Denied"
          width="120"
          className="mb-4"
        />

        <h2 className="fw-bold mb-3" style={{ color: "#dc3545" }}>
          Access Denied
        </h2>

        <p className="text-muted mb-4">
          You don’t have the necessary permissions to view this page.
        </p>

        <Link to="/">
          <button className="btn btn-danger px-4">
            Go to Home
          </button>
        </Link>
      </div>
    </div>
  );
};

export default AccessDenied;