import React from "react";
import { useNavigate } from "react-router-dom";

function AdminHeader() {
  const navigate = useNavigate();

  return (
    <header style={styles.header}>
      <h3 style={styles.logo} onClick={() => navigate("/admin/dashboard")}>
         Emp Live Tracker
      </h3>

      <nav style={styles.nav}>
        <button style={styles.navBtn} onClick={() => navigate("/admin/dashboard")}>
          Dashboard
        </button>
        <button style={styles.navBtn} onClick={() => navigate("/admin/employees")}>
          Employees
        </button>
        <button style={styles.navBtn} onClick={() => navigate("/admin/live-webcam")}>
          Webcam & Screen
        </button>
        <button
          style={styles.logoutBtn}
          onClick={() => {
            localStorage.clear();
            navigate("/login");
          }}
        >
          Logout
        </button>
      </nav>
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 28px",
    background: "#1e293b",
    color: "#fff",
  },
  logo: {
    margin: 0,
    cursor: "pointer",
    fontSize: "18px",
  },
  nav: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  navBtn: {
    background: "transparent",
    color: "#e2e8f0",
    border: "1px solid #475569",
    padding: "8px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
  logoutBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default AdminHeader;