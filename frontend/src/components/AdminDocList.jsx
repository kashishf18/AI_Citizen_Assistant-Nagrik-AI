import { useState, useEffect } from "react";
import { UploadCloud, RefreshCw, Trash2, FileText } from "lucide-react";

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (error) return <p className="text-red-500 font-medium">{error}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <FileText size={20} className="text-blue-500" />
          Knowledge Base Documents
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-blue-500 font-medium text-sm">
            <UploadCloud size={16} />
            Upload PDF
            <input type="file" accept=".pdf" className="hidden" onChange={handleUpload} />
          </label>
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
            onClick={handleReindex} 
            disabled={reindexing}
          >
            <RefreshCw size={16} className={reindexing ? "animate-spin" : ""} />
            {reindexing ? "Reindexing..." : "Rebuild Index"}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm">Filename</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm">Status</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm text-right">Chunks</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 text-sm text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {docs.map(doc => (
                  <tr key={doc.filename} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-gray-100">{doc.filename}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        doc.status === "active" 
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400 text-right">{doc.chunk_count || 0}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(doc.filename)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 inline-flex"
                        aria-label="Delete document"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {docs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                      No documents found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
