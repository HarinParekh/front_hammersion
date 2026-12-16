import { useContext } from "react";
import { EmployeeContext } from "../context/EmployeeContext";

function useEmployees() {
  return useContext(EmployeeContext);
}

export default useEmployees;