import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [docs, setDocs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const debounceTimeout = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    // Fetch logged-in user
    fetch("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setUser(data))
      .catch((err) => console.error("❌ Error fetching user:", err));

    // Fetch all documents
    fetchDocuments();
  }, [navigate]);

  const fetchDocuments = async (query = "") => {
    const token = localStorage.getItem("token");
    try {
      const url = query
        ? `http://localhost:5000/api/documents/search?q=${encodeURIComponent(query)}`
        : "http://localhost:5000/api/documents";
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setDocs(data);
    } catch (err) {
      console.error("❌ Error fetching docs:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const summarizeDoc = async (id) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/documents/${id}/summarize`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) setDocs((prev) => prev.map((d) => (d._id === id ? data : d)));
  };

  const generateDocTags = async (id) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/documents/${id}/tags`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) setDocs((prev) => prev.map((d) => (d._id === id ? data : d)));
  };

  const deleteDoc = async (id) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Are you sure you want to delete this document?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDocs((prev) => prev.filter((d) => d._id !== id));
        alert("✅ Document deleted");
      } else {
        alert("❌ Failed to delete document");
      }
    } catch (err) {
      console.error("❌ Error deleting doc:", err);
    }
  };

  // 🔍 Real-time search with debounce
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(() => {
      fetchDocuments(value);
    }, 500); // wait 500ms after typing stops
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Dashboard</h2>

      {user ? (
        <div>
          <p>
            Welcome, {user.name} ({user.email})
          </p>
          <button onClick={() => navigate("/add-document")}>+ Add Document</button>
          <button onClick={handleLogout} style={{ marginLeft: "10px" }}>
            Logout
          </button>
        </div>
      ) : (
        <p>Loading user info...</p>
      )}

      <hr />

      {/* 🔍 Real-time search input */}
      <div style={{ marginTop: "20px", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search documents..."
          value={searchQuery}
          onChange={handleSearchChange}
          style={{ padding: "5px", width: "250px" }}
        />
      </div>

      <h3>Your Documents</h3>
      {docs.length > 0 ? (
        <ul>
          {docs.map((doc) => (
            <li key={doc._id} style={{ marginBottom: "20px" }}>
              <h4>{doc.title}</h4>
              <p>{doc.summary || "Summary not generated yet"}</p>
              <p>
                <b>Tags:</b>{" "}
                {doc.tags && doc.tags.length > 0
                  ? doc.tags.join(", ")
                  : "Tags not generated yet"}
              </p>
              <small>
                By {doc.createdBy?.name || "Unknown"} ({doc.createdBy?.email || "No email"})
              </small>
              <br />

              <button onClick={() => summarizeDoc(doc._id)}>Summarize with Gemini</button>
              <button
                onClick={() => generateDocTags(doc._id)}
                style={{ marginLeft: "10px" }}
              >
                Generate Tags with Gemini
              </button>
              <button
                onClick={() => navigate(`/edit-document/${doc._id}`)}
                style={{ marginLeft: "10px" }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => deleteDoc(doc._id)}
                style={{ marginLeft: "10px", color: "red" }}
              >
                🗑️ Delete
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No documents found.</p>
      )}
    </div>
  );
}

export default Dashboard;
