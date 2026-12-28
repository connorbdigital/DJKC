// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";
    const slug = searchParams.get("slug");

    // Draft and unpublished posts are admin-only.
    if (includeAll) {
      const session = await auth();
      const denied = requireAdmin(session);
      if (denied) return denied;
    }

    if (slug) {
      const rows =
        await sql`SELECT * FROM blog_posts WHERE slug = ${slug} LIMIT 1`;
      if (!rows[0])
        return Response.json({ error: "Not found" }, { status: 404 });

      // A slug must not expose drafts or other unpublished posts publicly.
      if (rows[0].status !== "published") {
        const session = await auth();
        const denied = requireAdmin(session);
        if (denied)
          return Response.json({ error: "Not found" }, { status: 404 });
      }

      return Response.json({ post: rows[0] });
    }

    const posts = includeAll
      ? await sql`SELECT * FROM blog_posts ORDER BY created_at DESC`
      : await sql`SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC NULLS LAST, created_at DESC`;

    return Response.json({ posts });
  } catch (err) {
    console.error("GET /api/blog-posts error:", err);
    return Response.json(
      { error: "Failed to fetch posts", posts: [] },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const body = await request.json();
    const {
      slug,
      title,
      excerpt,
      content,
      author,
      category,
      tags,
      cover_image,
      status,
    } = body;
    if (!slug || !title)
      return Response.json(
        { error: "Slug and title are required" },
        { status: 400 },
      );

    const existing = await sql`SELECT id FROM blog_posts WHERE slug = ${slug}`;
    if (existing.length)
      return Response.json(
        { error: "A post with this slug already exists" },
        { status: 409 },
      );

    const rows = await sql`
      INSERT INTO blog_posts (slug, title, excerpt, content, author, category, tags, cover_image, status, published_at, created_at, updated_at)
      VALUES (${slug}, ${title}, ${excerpt || null}, ${content || null}, ${author || "SiteBuildUp Team"}, ${category || "General"}, ${JSON.stringify(tags || [])}::jsonb, ${cover_image || null}, ${status || "draft"}, ${status === "published" ? new Date().toISOString() : null}, NOW(), NOW())
      RETURNING *
    `;
    return Response.json({ success: true, post: rows[0] });
  } catch (err) {
    console.error("POST /api/blog-posts error:", err);
    return Response.json({ error: "Failed to create post" }, { status: 500 });
  }
}

async function PUT(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const body = await request.json();
    const {
      id,
      slug,
      title,
      excerpt,
      content,
      author,
      category,
      tags,
      cover_image,
      status,
    } = body;
    if (!id)
      return Response.json({ error: "Post id is required" }, { status: 400 });

    const rows = await sql`
      UPDATE blog_posts SET
        slug = ${slug},
        title = ${title},
        excerpt = ${excerpt || null},
        content = ${content || null},
        author = ${author || "SiteBuildUp Team"},
        category = ${category || "General"},
        tags = ${JSON.stringify(tags || [])}::jsonb,
        cover_image = ${cover_image || null},
        status = ${status || "draft"},
        published_at = ${status === "published" ? new Date().toISOString() : null},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    if (!rows.length)
      return Response.json({ error: "Post not found" }, { status: 404 });
    return Response.json({ success: true, post: rows[0] });
  } catch (err) {
    console.error("PUT /api/blog-posts error:", err);
    return Response.json({ error: "Failed to update post" }, { status: 500 });
  }
}

async function DELETE(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id)
      return Response.json({ error: "Post id is required" }, { status: 400 });

    await sql`DELETE FROM blog_posts WHERE id = ${id}`;
    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/blog-posts error:", err);
    return Response.json({ error: "Failed to delete post" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1PUT = adaptV1Route(PUT, (params: {  }) => params);
export { v1PUT as PUT };
const v1DELETE = adaptV1Route(DELETE, (params: {  }) => params);
export { v1DELETE as DELETE };
