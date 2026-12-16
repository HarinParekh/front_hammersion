// import logo from './logo.svg';
// import './App.css';
// import AdminDashboard from './pages/AdminDashboard';

// function App() {
//   return (
//     <div className="App">
//       <AdminDashboard>
//       {/* <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header> */}
//       </>
//     </div>
//   );
// }

// export default App;

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import { EmployeeProvider } from "./context/EmployeeContext";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeManagement from "./pages/EmployeeManagement";
import EmployeeProfile from "./pages/EmployeeProfile";
import LiveWebcam from "./pages/LiveWebcam";

function App() {
  return (
    <EmployeeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/dashboard" />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/employees" element={<EmployeeManagement />} />
          <Route path="/admin/employees/:id" element={<EmployeeProfile />} />
          <Route path="/admin/live-webcam" element={<LiveWebcam />} />
        </Routes>
      </BrowserRouter>
    </EmployeeProvider>
  );
}

export default App;