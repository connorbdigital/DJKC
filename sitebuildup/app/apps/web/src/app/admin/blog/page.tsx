// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Blog CMS — admin panel to create, edit, publish and delete blog posts
 * without touching code. Posts are stored in the blog_posts table.
 */

const emptyPost = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  author: "SiteBuildUp Team",
  category: "Web Development",
  tags: "",
  cover_image: "",
  status: "draft",
};

export default function AdminBlogPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPost);
  const [message, setMessage] = useState(null);

  // Fetch all posts (including drafts)
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const res = await fetch("/api/blog-posts?all=true");
      if (!res.ok) throw new Error("Failed to load posts");
      return res.json();
    },
  });

  // Save (create or update)
  const saveMutation = useMutation({
    mutationFn: async (postData) => {
      const isEdit = !!postData.id;
      const res = await fetch("/api/blog-posts", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save post");
      }
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      setEditing(null);
      setForm(emptyPost);
      setMessage({ type: "success", text: "Post saved successfully" });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (err) => {
      setMessage({ type: "error", text: err.message });
    },
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`/api/blog-posts?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete post");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      setMessage({ type: "success", text: "Post deleted" });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (err) => setMessage({ type: "error", text: err.message }),
  });

  const startEdit = (post) => {
    setEditing(post);
    setForm({
      ...post,
      tags: Array.isArray(post.tags) ? post.tags.join(", ") : post.tags || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    saveMutation.mutate(payload);
  };

  const posts = data?.posts || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
        padding: "24px",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "32px",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "28px",
                fontWeight: 800,
                color: "#fff",
                margin: 0,
              }}
            >
              📝 Blog CMS
            </h1>
            <p
              style={{
                color: "rgba(255,255,255,0.5)",
                fontSize: "14px",
                margin: "4px 0 0",
              }}
            >
              Publish and manage blog posts without code
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <a
              href="/admin"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                padding: "10px 16px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.7)",
                textDecoration: "none",
              }}
            >
              ← Admin
            </a>
            <button
              onClick={() => {
                setEditing({});
                setForm(emptyPost);
              }}
              style={{
                background: "linear-gradient(135deg,#9333ea,#4f46e5)",
                border: "none",
                borderRadius: "10px",
                padding: "10px 20px",
                fontSize: "13px",
                fontWeight: 700,
                color: "#fff",
                cursor: "pointer",
              }}
            >
              + New Post
            </button>
          </div>
        </div>

        {message && (
          <div
            style={{
              background:
                message.type === "success"
                  ? "rgba(34,197,94,0.1)"
                  : "rgba(239,68,68,0.1)",
              border: `1px solid ${message.type === "success" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
              borderRadius: "12px",
              padding: "12px 16px",
              marginBottom: "20px",
              color: message.type === "success" ? "#4ade80" : "#f87171",
              fontSize: "14px",
            }}
          >
            {message.text}
          </div>
        )}

        {/* Editor form */}
        {editing && (
          <form
            onSubmit={handleSubmit}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "20px",
              padding: "28px",
              marginBottom: "32px",
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "18px",
                fontWeight: 700,
                color: "#fff",
                marginBottom: "20px",
              }}
            >
              {form.id ? "Edit post" : "New post"}
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "14px",
                marginBottom: "14px",
              }}
            >
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                      slug: form.id
                        ? form.slug
                        : e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, "")
                            .slice(0, 80),
                    })
                  }
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Slug (URL)
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="my-post-url"
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.5)",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Excerpt (shown on blog listing)
              </label>
              <textarea
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                rows={2}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  fontSize: "14px",
                  color: "#fff",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.5)",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Content (HTML or plain text)
              </label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={10}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  fontSize: "14px",
                  color: "#fff",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "monospace",
                }}
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "14px",
                marginBottom: "20px",
              }}
            >
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Author
                </label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Category
                </label>
                <input
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Tags (comma separated)
                </label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="seo, web, ai"
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    display: "block",
                    marginBottom: "6px",
                  }}
                >
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    color: "#fff",
                    outline: "none",
                  }}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                style={{
                  background: "linear-gradient(135deg,#9333ea,#4f46e5)",
                  border: "none",
                  borderRadius: "10px",
                  padding: "12px 24px",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                  opacity: saveMutation.isPending ? 0.6 : 1,
                }}
              >
                {saveMutation.isPending ? "Saving..." : "Save Post"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(emptyPost);
                }}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  padding: "12px 24px",
                  fontSize: "14px",
                  color: "rgba(255,255,255,0.7)",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Posts list */}
        {isLoading ? (
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              textAlign: "center",
              padding: "40px",
            }}
          >
            Loading posts...
          </p>
        ) : error ? (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "12px",
              padding: "16px",
              color: "#f87171",
              fontSize: "14px",
            }}
          >
            Failed to load posts. Make sure the blog_posts table exists.
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {posts.length === 0 && (
              <p
                style={{
                  color: "rgba(255,255,255,0.4)",
                  textAlign: "center",
                  padding: "40px",
                }}
              >
                No posts yet. Create your first one!
              </p>
            )}
            {posts.map((p) => (
              <div
                key={p.id}
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "14px",
                  padding: "18px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "4px",
                    }}
                  >
                    <span
                      style={{
                        background:
                          p.status === "published"
                            ? "rgba(34,197,94,0.15)"
                            : "rgba(251,191,36,0.15)",
                        border: `1px solid ${p.status === "published" ? "rgba(34,197,94,0.3)" : "rgba(251,191,36,0.3)"}`,
                        borderRadius: "100px",
                        padding: "2px 10px",
                        fontSize: "11px",
                        color: p.status === "published" ? "#4ade80" : "#fbbf24",
                        fontWeight: 600,
                      }}
                    >
                      {p.status}
                    </span>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "rgba(255,255,255,0.35)",
                      }}
                    >
                      {p.category}
                    </span>
                  </div>
                  <h3
                    style={{
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#fff",
                      margin: "0 0 2px",
                    }}
                  >
                    {p.title}
                  </h3>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.4)",
                      margin: 0,
                    }}
                  >
                    /blog/{p.slug} · {p.author}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                  <a
                    href={`/blog/${p.slug}`}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      padding: "8px 14px",
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.6)",
                      textDecoration: "none",
                    }}
                  >
                    View
                  </a>
                  <button
                    onClick={() => startEdit(p)}
                    style={{
                      background: "rgba(147,51,234,0.15)",
                      border: "1px solid rgba(147,51,234,0.3)",
                      borderRadius: "8px",
                      padding: "8px 14px",
                      fontSize: "12px",
                      color: "#c084fc",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${p.title}"?`))
                        deleteMutation.mutate(p.id);
                    }}
                    style={{
                      background: "rgba(239,68,68,0.12)",
                      border: "1px solid rgba(239,68,68,0.3)",
                      borderRadius: "8px",
                      padding: "8px 14px",
                      fontSize: "12px",
                      color: "#f87171",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
