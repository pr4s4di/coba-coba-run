export default function HomePage() {
  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem", color: "#58a6ff" }}>
        Coba Coba Run
      </h1>
      <p style={{ fontSize: "1.125rem", color: "#8b949e", maxWidth: "600px" }}>
        Project <code>coba-coba-run</code> successfully running inside Docker workspace on port 3003.
      </p>
    </main>
  );
}
