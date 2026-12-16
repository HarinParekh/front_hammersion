import React, { createContext, useEffect, useState } from "react";
import { getEmployees } from "../services/employeeService";

export const EmployeeContext = createContext();

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await getEmployees();
      setEmployees(data);
    };
    loadData();
  }, []);

  const addEmployee = (newEmp) => {
    const created = {
      ...newEmp,
      id: `EMP-${Math.floor(107 + Math.random() * 890)}`,
      shiftStart: newEmp.status === "online" ? "Just now" : "—",
      hoursToday: "0h 00m",
      joinedDate: new Date().toISOString().split("T")[0],
      activityLog: [{ time: "Just now", event: "Added by Admin" }],
    };
    setEmployees((prev) => [created, ...prev]);
  };

  const deleteEmployee = (id) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  };

  const toggleOnline = (id) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== id) return emp;
        const nextStatus = emp.status === "online" ? "offline" : "online";
        return {
          ...emp,
          status: nextStatus,
          isWorking: nextStatus === "offline" ? false : emp.isWorking,
          currentTask: nextStatus === "offline" ? "Shift Ended" : "Online / Available",
        };
      })
    );
  };

  const toggleWorking = (id) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== id) return emp;
        const nextWorking = !emp.isWorking;
        return {
          ...emp,
          status: nextWorking ? "online" : emp.status,
          isWorking: nextWorking,
          currentTask: nextWorking ? "Working on assigned task" : "On Break / Idle",
        };
      })
    );
  };

  const totalEmployees = employees.length;
  const onlineEmployees = employees.filter((e) => e.status === "online").length;
  const offlineEmployees = totalEmployees - onlineEmployees;
  const workingEmployees = employees.filter((e) => e.isWorking).length;

  return (
    <EmployeeContext.Provider
      value={{
        employees,
        totalEmployees,
        onlineEmployees,
        offlineEmployees,
        workingEmployees,
        addEmployee,
        deleteEmployee,
        toggleOnline,
        toggleWorking,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}