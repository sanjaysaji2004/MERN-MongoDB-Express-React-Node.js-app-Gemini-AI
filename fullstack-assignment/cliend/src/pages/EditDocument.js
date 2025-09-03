import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditDocument() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`http://localhost:5000/api/documents`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((docs) => {
        const doc = docs.find((d) => d._id === id);
        if (doc) {
          setTitle(doc.title);
          setContent(doc.content);
        }
      });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        alert("✅ Document updated!");
        navigate("/dashboard");
      } else {
        alert("❌ Failed to update document");
      }
    } catch (err) {
      console.error("❌ Error updating doc:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Edit Document</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ display: "block", marginBottom: "10px", width: "300px" }}
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows="6"
          style={{ display: "block", marginBottom: "10px", width: "300px" }}
        ></textarea>
        <button type="submit">Update Document</button>
      </form>
    </div>
  );
}

export default EditDocument;
