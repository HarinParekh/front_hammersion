import React from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

function DashboardLayout({ children }) {
  return (
    <>
      <AdminHeader />
      <div style={styles.container}>{children}</div>
      <Footer />
    </>
  );
}

const styles = {
  container: {
    padding: "25px",
    background: "#f4f6f9",
    minHeight: "calc(100vh - 115px)",
  },
};

export default DashboardLayout;