// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";

// import DashboardLayout from "../layouts/DashboardLayout";
// import useEmployees from "../hooks/useEmployees";

// function AdminDashboard() {
//   const navigate = useNavigate();
//   const {
//     employees,
//     totalEmployees,
//     onlineEmployees,
//     offlineEmployees,
//     workingEmployees,
//     toggleOnline,
//     toggleWorking,
//   } = useEmployees();

//   // Tracks which KPI card is selected to dynamically filter the table
//   const [selectedKpi, setSelectedKpi] = useState("working");

//   const getPercent = (count) => {
//     if (!totalEmployees) return "0%";
//     return `${Math.round((count / totalEmployees) * 100)}%`;
//   };

//   /* ================= DYNAMIC KPI CONFIG ================= */
//   const kpiCards = [
//     {
//       key: "all",
//       title: "Total Employees",
//       value: totalEmployees,
//       subtitle: "100% of organization",
//       bg: "linear-gradient(135deg,#6366f1,#8b5cf6)",
//     },
//     {
//       key: "online",
//       title: "Online Employees",
//       value: onlineEmployees,
//       subtitle: `${getPercent(onlineEmployees)} of workforce`,
//       bg: "linear-gradient(135deg,#16a34a,#22c55e)",
//     },
//     {
//       key: "offline",
//       title: "Offline Employees",
//       value: offlineEmployees,
//       subtitle: `${getPercent(offlineEmployees)} of workforce`,
//       bg: "linear-gradient(135deg,#475569,#64748b)",
//     },
//     {
//       key: "working",
//       title: "Currently Working",
//       value: workingEmployees,
//       subtitle: `${getPercent(workingEmployees)} actively working`,
//       bg: "linear-gradient(135deg,#2563eb,#3b82f6)",
//     },
//   ];

//   /* ================= DYNAMIC TABLE FILTERING ================= */
//   const filteredEmployees = employees.filter((emp) => {
//     if (selectedKpi === "online") return emp.status === "online";
//     if (selectedKpi === "offline") return emp.status === "offline";
//     if (selectedKpi === "working") return emp.isWorking;
//     return true; // "all"
//   });

//   const activeKpiTitle =
//     kpiCards.find((card) => card.key === selectedKpi)?.title || "Employees";

//   return (
//     <DashboardLayout>
//       {/* ===== TOP BAR ===== */}
//       <div style={styles.topBar}>
//         <h2 style={{ margin: 0 }}>📊 Emp Live Tracker — Admin Dashboard</h2>
//         <button
//           style={styles.manageBtn}
//           onClick={() => navigate("/admin/employees")}
//         >
//           Manage Employees →
//         </button>
//       </div>

//       {/* ===== DYNAMIC KPI STAT CARDS ===== */}
//       <div style={styles.statsGrid}>
//         {kpiCards.map((kpi) => {
//           const isActive = selectedKpi === kpi.key;
//           return (
//             <div
//               key={kpi.key}
//               onClick={() => setSelectedKpi(kpi.key)}
//               style={{
//                 ...styles.statBox,
//                 background: kpi.bg,
//                 transform: isActive ? "translateY(-4px)" : "none",
//                 outline: isActive ? "3px solid #1e293b" : "none",
//               }}
//             >
//               <p style={styles.statTitle}>{kpi.title}</p>
//               <h1 style={styles.statValue}>{kpi.value}</h1>
//               <span style={styles.statSub}>{kpi.subtitle}</span>
//             </div>
//           );
//         })}
//       </div>

//       {/* ===== DYNAMIC EMPLOYEE TABLE ===== */}
//       <div style={styles.card}>
//         <div style={styles.tableHeader}>
//           <h3 style={{ margin: 0 }}>
//             💼 {activeKpiTitle} ({filteredEmployees.length})
//           </h3>
//           <button
//             style={styles.linkBtn}
//             onClick={() => navigate("/admin/employees")}
//           >
//             View All in Management →
//           </button>
//         </div>

//         {filteredEmployees.length === 0 ? (
//           <p style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>
//             No employees found in this category.
//           </p>
//         ) : (
//           <table style={styles.table}>
//             <thead>
//               <tr style={styles.thRow}>
//                 <th style={styles.th}>ID</th>
//                 <th style={styles.th}>Name</th>
//                 <th style={styles.th}>Department</th>
//                 <th style={styles.th}>Status</th>
//                 <th style={styles.th}>Current Task</th>
//                 <th style={styles.th}>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredEmployees.map((emp) => (
//                 <tr key={emp.id} style={styles.tr}>
//                   <td style={styles.td}>{emp.id}</td>
//                   <td style={styles.td}>
//                     <strong>{emp.name}</strong>
//                     <div style={{ fontSize: "12px", color: "#64748b" }}>
//                       {emp.role}
//                     </div>
//                   </td>
//                   <td style={styles.td}>{emp.department}</td>
//                   <td style={styles.td}>
//                     <span
//                       style={
//                         emp.status === "online"
//                           ? styles.badgeGreen
//                           : styles.badgeGray
//                       }
//                     >
//                       {emp.status.toUpperCase()}
//                     </span>
//                   </td>
//                   <td style={styles.td}>{emp.currentTask}</td>
//                   <td style={styles.td}>
//                     <div style={styles.btnGroup}>
//                       <button
//                         style={styles.viewBtn}
//                         onClick={() => navigate(`/admin/employees/${emp.id}`)}
//                       >
//                         Profile
//                       </button>
//                       <button
//                         style={styles.toggleBtn}
//                         onClick={() => toggleOnline(emp.id)}
//                       >
//                         {emp.status === "online" ? "Offline" : "Online"}
//                       </button>
//                       <button
//                         style={styles.toggleBtn}
//                         onClick={() => toggleWorking(emp.id)}
//                       >
//                         {emp.isWorking ? "Idle" : "Working"}
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>
//     </DashboardLayout>
//   );
// }

// /* ================= STYLES ================= */

// const styles = {
//   topBar: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: "25px",
//   },
//   manageBtn: {
//     background: "#6366f1",
//     color: "#fff",
//     border: "none",
//     padding: "10px 18px",
//     borderRadius: "8px",
//     cursor: "pointer",
//     fontWeight: "600",
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
//     gap: "20px",
//     marginBottom: "25px",
//   },
//   statBox: {
//     color: "#fff",
//     padding: "22px",
//     borderRadius: "12px",
//     boxShadow: "0 6px 14px rgba(0,0,0,0.12)",
//     cursor: "pointer",
//     transition: "all 0.2s ease",
//   },
//   statTitle: {
//     margin: 0,
//     fontSize: "14px",
//     opacity: 0.9,
//   },
//   statValue: {
//     margin: "8px 0 4px",
//     fontSize: "34px",
//   },
//   statSub: {
//     fontSize: "12px",
//     opacity: 0.85,
//   },
//   card: {
//     background: "#fff",
//     padding: "18px",
//     borderRadius: "12px",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
//   },
//   tableHeader: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: "15px",
//   },
//   linkBtn: {
//     background: "transparent",
//     border: "none",
//     color: "#6366f1",
//     fontWeight: "600",
//     cursor: "pointer",
//   },
//   table: {
//     width: "100%",
//     borderCollapse: "collapse",
//   },
//   thRow: {
//     background: "#f8fafc",
//     textAlign: "left",
//   },
//   th: {
//     padding: "12px",
//     borderBottom: "1px solid #e2e8f0",
//     fontSize: "13px",
//     color: "#475569",
//   },
//   tr: {
//     borderBottom: "1px solid #f1f5f9",
//   },
//   td: {
//     padding: "12px",
//     fontSize: "14px",
//   },
//   badgeGreen: {
//     background: "#dcfce7",
//     color: "#166534",
//     padding: "4px 10px",
//     borderRadius: "12px",
//     fontSize: "12px",
//     fontWeight: "700",
//   },
//   badgeGray: {
//     background: "#e2e8f0",
//     color: "#475569",
//     padding: "4px 10px",
//     borderRadius: "12px",
//     fontSize: "12px",
//     fontWeight: "700",
//   },
//   btnGroup: {
//     display: "flex",
//     gap: "6px",
//   },
//   viewBtn: {
//     background: "#eef2ff",
//     color: "#4f46e5",
//     border: "none",
//     padding: "6px 10px",
//     borderRadius: "6px",
//     cursor: "pointer",
//     fontWeight: "600",
//     fontSize: "12px",
//   },
//   toggleBtn: {
//     background: "#f1f5f9",
//     color: "#334155",
//     border: "1px solid #cbd5e1",
//     padding: "6px 10px",
//     borderRadius: "6px",
//     cursor: "pointer",
//     fontSize: "12px",
//   },
// };

// export default AdminDashboard;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import useEmployees from "../hooks/useEmployees";

function AdminDashboard() {
  const navigate = useNavigate();
  const {
    employees,
    totalEmployees,
    onlineEmployees,
    offlineEmployees,
    workingEmployees,
  } = useEmployees();

  // Tracks which KPI card is selected to dynamically filter the table
  const [selectedKpi, setSelectedKpi] = useState("working");

  const getPercent = (count) => {
    if (!totalEmployees) return "0%";
    return `${Math.round((count / totalEmployees) * 100)}%`;
  };

  /* ================= DYNAMIC KPI CONFIG ================= */
  const kpiCards = [
    {
      key: "all",
      title: "Total Employees",
      value: totalEmployees,
      subtitle: "100% of organization",
      bg: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    },
    {
      key: "online",
      title: "Online Employees",
      value: onlineEmployees,
      subtitle: `${getPercent(onlineEmployees)} of workforce`,
      bg: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    },
    {
      key: "offline",
      title: "Offline Employees",
      value: offlineEmployees,
      subtitle: `${getPercent(offlineEmployees)} of workforce`,
      bg: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    },
    {
      key: "working",
      title: "Currently Working",
      value: workingEmployees,
      subtitle: `${getPercent(workingEmployees)} actively working`,
      bg: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    },
  ];

  /* ================= DYNAMIC TABLE FILTERING ================= */
  const filteredEmployees = employees.filter((emp) => {
    if (selectedKpi === "online") return emp.status === "online";
    if (selectedKpi === "offline") return emp.status === "offline";
    if (selectedKpi === "working") return emp.isWorking;
    return true; // "all"
  });

  const activeKpiTitle =
    kpiCards.find((card) => card.key === selectedKpi)?.title || "Employees";

  return (
    <DashboardLayout>
      {/* ===== TOP BAR ===== */}
      <div style={styles.topBar}>
        <h2 style={{ margin: 0 }}> Admin Dashboard</h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            style={styles.webcamBtn}
            onClick={() => navigate("/admin/live-webcam")}
          >
            Webcam & Screen
          </button>
          <button
            style={styles.manageBtn}
            onClick={() => navigate("/admin/employees")}
          >
            Manage Employees →
          </button>
        </div>
      </div>

      {/* ===== DYNAMIC KPI STAT CARDS ===== */}
      <div style={styles.statsGrid}>
        {kpiCards.map((kpi) => {
          const isActive = selectedKpi === kpi.key;
          return (
            <div
              key={kpi.key}
              onClick={() => setSelectedKpi(kpi.key)}
              style={{
                ...styles.statBox,
                background: kpi.bg,
                transform: isActive ? "translateY(-4px)" : "none",
                outline: isActive ? "3px solid #1e293b" : "none",
              }}
            >
              <p style={styles.statTitle}>{kpi.title}</p>
              <h1 style={styles.statValue}>{kpi.value}</h1>
              <span style={styles.statSub}>{kpi.subtitle}</span>
            </div>
          );
        })}
      </div>

      {/* ===== DYNAMIC EMPLOYEE TABLE ===== */}
      <div style={styles.card}>
        <div style={styles.tableHeader}>
          <h3 style={{ margin: 0 }}>
             {activeKpiTitle} ({filteredEmployees.length})
          </h3>
          <button
            style={styles.linkBtn}
            onClick={() => navigate("/admin/employees")}
          >
            View All in Management →
          </button>
        </div>

        {filteredEmployees.length === 0 ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>
            No employees found in this category.
          </p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Current Task</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} style={styles.tr}>
                  <td style={styles.td}>{emp.id}</td>
                  <td style={styles.td}>
                    <strong>{emp.name}</strong>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>
                      {emp.role}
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
                  <td style={styles.td}>{emp.currentTask}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.viewBtn}
                      onClick={() => navigate(`/admin/employees/${emp.id}`)}
                    >
                      Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}

/* ================= STYLES ================= */

const styles = {
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },
  manageBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  webcamBtn: {
    background: "#0f172a",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "20px",
    marginBottom: "25px",
  },
  statBox: {
    color: "#fff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 6px 14px rgba(0,0,0,0.12)",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  statTitle: {
    margin: 0,
    fontSize: "14px",
    opacity: 0.9,
  },
  statValue: {
    margin: "8px 0 4px",
    fontSize: "34px",
  },
  statSub: {
    fontSize: "12px",
    opacity: 0.85,
  },
  card: {
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  linkBtn: {
    background: "transparent",
    border: "none",
    color: "#6366f1",
    fontWeight: "600",
    cursor: "pointer",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  thRow: {
    background: "#f8fafc",
    textAlign: "left",
  },
  th: {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: "13px",
    color: "#475569",
  },
  tr: {
    borderBottom: "1px solid #f1f5f9",
  },
  td: {
    padding: "12px",
    fontSize: "14px",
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
  viewBtn: {
    background: "#eef2ff",
    color: "#4f46e5",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "12px",
  },
};

export default AdminDashboard;