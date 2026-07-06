import { useState, useEffect } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function AdminDocList({ secret, token }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reindexing, setReindexing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDocs = () => {
    setLoading(true);
    const headers = { "X-Admin-Secret": secret };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    fetch(`${API_BASE_URL}/api/admin/documents`, { headers })
      .then(r => {
        if (!r.ok) throw new Error("Auth failed");
        return r.json();
      })
      .then(data => setDocs(data.documents || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDocs();
  }, [secret, token]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      const headers = { "X-Admin-Secret": secret };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/admin/upload-pdf`, {
        method: "POST",
        headers,
        body: formData,
      });
      if (res.ok) fetchDocs();
      else alert("Upload failed");
    } catch (err) {
      alert("Upload error");
    }
    e.target.value = null; // reset input
  };

  const handleDelete = async (filename) => {
    if (!confirm(`Delete ${filename}?`)) return;
    try {
      const headers = { "X-Admin-Secret": secret };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/admin/documents/${filename}`, {
        method: "DELETE",
        headers,
      });
      if (res.ok) fetchDocs();
      else alert("Delete failed");
    } catch (err) {
      alert("Delete error");
    }
  };

  const handleReindex = async () => {
    setReindexing(true);
    try {
      const headers = { "X-Admin-Secret": secret };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/api/admin/reindex`, {
        method: "POST",
        headers,
      });
      if (res.ok) {
        alert("Reindex complete!");
        fetchDocs();
      } else {
        alert("Reindex failed");
      }
    } catch (err) {
      alert("Reindex error");
    } finally {
      setReindexing(false);
    }
  };

  if (error) return <p style={{color: "red"}}>{error}</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>Knowledge Base Documents</h3>
        <div style={{ display: "flex", gap: 10 }}>
          <label className="btn-secondary" style={{ cursor: "pointer", padding: "8px 16px" }}>
            Upload PDF
            <input type="file" accept=".pdf" style={{ display: "none" }} onChange={handleUpload} />
          </label>
          <button className="btn-primary" onClick={handleReindex} disabled={reindexing} style={{ padding: "8px 16px" }}>
            {reindexing ? "Reindexing..." : "Rebuild Index 🔄"}
          </button>
        </div>
      </div>

      {loading ? <p>Loading...</p> : (
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ccc" }}>
              <th style={{ padding: 8 }}>Filename</th>
              <th style={{ padding: 8 }}>Status</th>
              <th style={{ padding: 8 }}>Chunks</th>
              <th style={{ padding: 8 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {docs.map(doc => (
              <tr key={doc.filename} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{doc.filename}</td>
                <td style={{ padding: 8 }}>
                  <span style={{ 
                    padding: "2px 8px", borderRadius: 12, fontSize: "0.8rem",
                    backgroundColor: doc.status === "active" ? "#4caf50" : "#ff9800", color: "#fff" 
                  }}>
                    {doc.status}
                  </span>
                </td>
                <td style={{ padding: 8 }}>{doc.chunk_count || 0}</td>
                <td style={{ padding: 8 }}>
                  <button onClick={() => handleDelete(doc.filename)} style={{ color: "red", cursor: "pointer", border: "none", background: "none" }}>Delete</button>
                </td>
              </tr>
            ))}
            {docs.length === 0 && <tr><td colSpan={4} style={{ padding: 8, textAlign: "center" }}>No documents.</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}
