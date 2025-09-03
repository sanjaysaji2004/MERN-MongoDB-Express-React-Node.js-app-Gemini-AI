import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddDocument() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("✅ Document created successfully!");
        navigate("/dashboard");
      } else {
        alert(data.msg || "❌ Error creating document");
      }
    } catch (err) {
      console.error("❌ Error:", err);
      alert("Error creating document");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Add Document</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ display: "block", marginBottom: "10px", width: "300px" }}
        />
        <textarea
          placeholder="Enter content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows="6"
          style={{ display: "block", marginBottom: "10px", width: "300px" }}
        ></textarea>
        <button type="submit">Save Document</button>
      </form>
    </div>
  );
}

export default AddDocument;
