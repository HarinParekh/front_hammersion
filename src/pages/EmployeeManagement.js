import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import useEmployees from "../hooks/useEmployees";

function EmployeeManagement() {
  const navigate = useNavigate();
  const { employees, deleteEmployee, toggleOnline, toggleWorking } =
    useEmployees();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredEmployees = employees.filter((emp) => {
    const matchSearch =
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.id.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === "all" ||
      (filter === "online" && emp.status === "online") ||
      (filter === "offline" && emp.status === "offline") ||
      (filter === "working" && emp.isWorking);

    return matchSearch && matchFilter;
  });

  return (
    <DashboardLayout>
      <div style={styles.topBar}>
        <h2 style={{ margin: 0 }}>👥 Employee Management</h2>
      </div>

      {/* ===== SEARCH & FILTER BAR ===== */}
      <div style={styles.card}>
        <div style={styles.filterBar}>
          <input
            style={{ ...styles.input, flex: 1 }}
            placeholder="Search by name, ID, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            style={styles.input}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Employees</option>
            <option value="online">Online Only</option>
            <option value="offline">Offline Only</option>
            <option value="working">Currently Working</option>
          </select>
        </div>

        {/* ===== TABLE ===== */}
        <table style={styles.table}>
          <thead>
            <tr style={styles.thRow}>
              <th style={styles.th}>Employee</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Work State</th>
              <th style={styles.th}>Current Task</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp.id} style={styles.tr}>
                <td style={styles.td}>
                  <strong>{emp.name}</strong>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    {emp.role} • {emp.id}
                  </div>
                </td>
                <td style={styles.td}>{emp.department}</td>
                <td style={styles.td}>
                  <span
                    style={
                      emp.status === "online"
                        ? styles.badgeGreen
                        : styles.badgeGray
                    }
                  >
                    {emp.status.toUpperCase()}
                  </span>
                </td>
                <td style={styles.td}>
                  <span
                    style={emp.isWorking ? styles.badgeBlue : styles.badgeAmber}
                  >
                    {emp.isWorking ? "WORKING" : "NOT WORKING"}
                  </span>
                </td>
                <td style={styles.td}>{emp.currentTask}</td>
                <td style={styles.td}>
                  <div style={styles.btnGroup}>
                    <button
                      style={styles.viewBtn}
                      onClick={() => navigate(`/admin/employees/${emp.id}`)}
                    >
                      Profile
                    </button>
                    {/* <button
                      style={styles.toggleBtn}
                      onClick={() => toggleOnline(emp.id)}
                    >
                      {emp.status === "online" ? "Set Offline" : "Set Online"}
                    </button>
                    <button
                      style={styles.toggleBtn}
                      onClick={() => toggleWorking(emp.id)}
                    >
                      {emp.isWorking ? "Set Idle" : "Set Working"}
                    </button> */}
                    <button
                      style={styles.deleteBtn}
                      onClick={() => deleteEmployee(emp.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

const styles = {
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  card: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  filterBar: {
    display: "flex",
    gap: "12px",
    marginBottom: "18px",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  thRow: { background: "#f8fafc", textAlign: "left" },
  th: { padding: "12px", borderBottom: "1px solid #e2e8f0", fontSize: "13px" },
  tr: { borderBottom: "1px solid #f1f5f9" },
  td: { padding: "12px", fontSize: "14px" },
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
  btnGroup: { display: "flex", gap: "6px", flexWrap: "wrap" },
  viewBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
  },
  toggleBtn: {
    background: "#f1f5f9",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
  },
  deleteBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
  },
};

export default EmployeeManagement;