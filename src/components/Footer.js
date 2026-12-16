import React from "react";

function Footer() {
  return (
    <footer style={styles.footer}>
      © {new Date().getFullYear()} Emp Live Tracker — Admin Panel
    </footer>
  );
}

const styles = {
  footer: {
    textAlign: "center",
    padding: "16px",
    background: "#1e293b",
    color: "#cbd5e1",
    fontSize: "13px",
  },
};

export default Footer;