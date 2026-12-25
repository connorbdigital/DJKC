// @ts-nocheck
export default function TestPage() {
  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "#000",
        color: "#fff",
        minHeight: "100vh",
        textAlign: "center",
        paddingTop: "100px",
      }}
    >
      <h1>🚀 Test Page - Deployment Check</h1>
      <p>Timestamp: {new Date().toISOString()}</p>
      <p>If you can see this, the deployment server is working!</p>
    </div>
  );
}
