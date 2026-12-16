import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import useEmployees from "../hooks/useEmployees";

function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, toggleOnline, toggleWorking } = useEmployees();

  const employee = employees.find((emp) => emp.id === id);

  if (!employee) {
    return (
      <DashboardLayout>
        <div style={styles.card}>
          <h3>Employee Not Found</h3>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate("/admin/employees")}
          >
            ← Back to Employees
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <button
        style={styles.backBtn}
        onClick={() => navigate("/admin/employees")}
      >
        ← Back to Employee Management
      </button>

      {/* ===== PROFILE HEADER ===== */}
      <div style={styles.heroCard}>
        <div>
          <h2 style={{ margin: 0 }}>{employee.name}</h2>
          <p style={{ margin: "6px 0", color: "#64748b" }}>
            {employee.role} • {employee.department} • <strong>{employee.id}</strong>
          </p>
          <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
            <span
              style={
                employee.status === "online" ? styles.badgeGreen : styles.badgeGray
              }
            >
              {employee.status.toUpperCase()}
            </span>
            <span
              style={employee.isWorking ? styles.badgeBlue : styles.badgeAmber}
            >
              {employee.isWorking ? "CURRENTLY WORKING" : "NOT WORKING"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            style={styles.secondaryBtn}
            onClick={() => navigate(`/admin/live-webcam?employee=${employee.id}`)}
          >
            Webcam & Screen
          </button>
          <button
            style={styles.secondaryBtn}
            onClick={() => toggleOnline(employee.id)}
          >
            Set {employee.status === "online" ? "Offline" : "Online"}
          </button>
          <button
            style={styles.primaryBtn}
            onClick={() => toggleWorking(employee.id)}
          >
            {employee.isWorking ? "Mark Idle" : "Mark Working"}
          </button>
        </div>
      </div>

      {/* ===== DETAILS GRID ===== */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <h4 style={{ marginTop: 0 }}>Contact & Work Details</h4>
          <p><strong>Email:</strong> {employee.email}</p>
          <p><strong>Phone:</strong> {employee.phone || "N/A"}</p>
          <p><strong>Location:</strong> {employee.location || "N/A"}</p>
          <p><strong>Joined Date:</strong> {employee.joinedDate}</p>
          <p><strong>Shift Start:</strong> {employee.shiftStart}</p>
          <p><strong>Hours Today:</strong> {employee.hoursToday}</p>
        </div>

        <div style={styles.card}>
          <h4 style={{ marginTop: 0 }}>Live Task & Activity Log</h4>
          <div style={styles.taskBox}>
            <div style={{ fontSize: "12px", color: "#64748b" }}>ACTIVE TASK</div>
            <strong>{employee.currentTask}</strong>
          </div>

          <ul style={styles.timeline}>
            {employee.activityLog.map((log, index) => (
              <li key={index} style={styles.timelineItem}>
                <span style={{ color: "#64748b", minWidth: "90px" }}>
                  {log.time}
                </span>
                <span>{log.event}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
}

const styles = {
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#4f46e5",
    fontWeight: "600",
    cursor: "pointer",
    marginBottom: "16px",
    fontSize: "14px",
  },
  heroCard: {
    background: "#fff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "20px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  taskBox: {
    background: "#f8fafc",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    marginBottom: "16px",
  },
  timeline: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  timelineItem: {
    display: "flex",
    gap: "14px",
    padding: "8px 0",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "14px",
  },
  primaryBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  secondaryBtn: {
    background: "#f1f5f9",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  badgeGreen: {
    background: "#dcfce7",
    color: "#166534",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeGray: {
    background: "#e2e8f0",
    color: "#475569",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeBlue: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeAmber: {
    background: "#fef3c7",
    color: "#b45309",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
};

export default EmployeeProfile;