const express = require("express");
const Document = require("../models/Document");
const auth = require("../middleware/authMiddleware");
const { summarizeDocument, generateTags } = require("../services/geminiService");

const router = express.Router();

// Create document with AI summary & tags
router.post("/", auth, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ msg: "Title and content are required" });
    }

    const summary = await summarizeDocument(content);
    const tags = await generateTags(content);

    const doc = new Document({
      title,
      content,
      summary,
      tags,
      createdBy: req.user.id,
    });

    await doc.save();
    res.json(doc);
  } catch (err) {
    console.error("❌ Error creating doc:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// Get documents (user → own docs, admin → all docs)
router.get("/", auth, async (req, res) => {
  try {
    let docs;
    if (req.user.role === "admin") {
      docs = await Document.find().populate("createdBy", "name email");
    } else {
      docs = await Document.find({ createdBy: req.user.id })
        .populate("createdBy", "name email");
    }
    res.json(docs);
  } catch (err) {
    console.error("❌ Error fetching docs:", err.message);
    res.status(500).send("Server error");
  }
});

// Update document
router.put("/:id", auth, async (req, res) => {
  try {
    let doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ msg: "Document not found" });

    if (doc.createdBy.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(401).json({ msg: "Not authorized" });
    }

    doc = await Document.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(doc);
  } catch (err) {
    console.error("❌ Error updating doc:", err.message);
    res.status(500).send("Server error");
  }
});

// Delete document
// Delete document
router.delete("/:id", auth, async (req, res) => {
  try {
    let doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ msg: "Document not found" });

    if (doc.createdBy.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // ✅ safer delete
    await Document.findByIdAndDelete(req.params.id);

    res.json({ msg: "Document removed" });
  } catch (err) {
    console.error("❌ Error deleting doc:", err.message);
    res.status(500).send("Server error");
  }
});


// Summarize existing doc
router.post("/:id/summarize", auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ msg: "Doc not found" });

    doc.summary = await summarizeDocument(doc.content);
    await doc.save();

    res.json(doc);
  } catch (err) {
    console.error("❌ Error summarizing doc:", err.message);
    res.status(500).send("Server error");
  }
});

// Generate tags for existing doc
router.post("/:id/tags", auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ msg: "Doc not found" });

    doc.tags = await generateTags(doc.content);
    await doc.save();

    res.json(doc);
  } catch (err) {
    console.error("❌ Error generating tags:", err.message);
    res.status(500).send("Server error");
  }
});

// 🔍 Regular text search
router.get("/search", auth, async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ msg: "Query is required" });

    const filter = {
      $or: [
        { title: new RegExp(q, "i") },
        { content: new RegExp(q, "i") },
        { tags: { $in: [new RegExp(q, "i")] } }
      ]
    };

    let docs;
    if (req.user.role === "admin") {
      docs = await Document.find(filter).populate("createdBy", "name email");
    } else {
      docs = await Document.find({ ...filter, createdBy: req.user.id })
        .populate("createdBy", "name email");
    }

    res.json(docs);
  } catch (err) {
    console.error("❌ Error searching docs:", err.message);
    res.status(500).send("Server error");
  }
});

// 🤖 Semantic search placeholder (Gemini embeddings later)
router.post("/semantic-search", auth, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ msg: "Query is required" });

    const filter = {
      $or: [
        { title: new RegExp(query, "i") },
        { content: new RegExp(query, "i") }
      ]
    };

    let docs;
    if (req.user.role === "admin") {
      docs = await Document.find(filter);
    } else {
      docs = await Document.find({ ...filter, createdBy: req.user.id });
    }

    res.json({ results: docs });
  } catch (err) {
    console.error("❌ Error semantic searching docs:", err.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
