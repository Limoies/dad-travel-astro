import fs from "fs"
import path from "path"
import matter from "gray-matter"
import type { Route, Post, RouteSummary, TagCount } from "@/types"

const ROOT_DIR = process.cwd()
const ROUTES_DIR = path.join(ROOT_DIR, "content", "routes")
const POSTS_DIR = path.join(ROOT_DIR, "content", "posts")

// ===== 确保目录存在 =====
export function ensureContentDirs() {
  if (!fs.existsSync(ROUTES_DIR)) fs.mkdirSync(ROUTES_DIR, { recursive: true })
  if (!fs.existsSync(POSTS_DIR)) fs.mkdirSync(POSTS_DIR, { recursive: true })
}

// ===== 读取单个 Markdown =====
function readMdFile(filePath: string): { data: any; content: string } | null {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8")
      return matter(raw)
    }
  } catch {}
  return null
}

// ===== 读取所有路线 =====
export function getAllRoutes(): Route[] {
  ensureContentDirs()
  if (!fs.existsSync(ROUTES_DIR)) return []
  const files = fs.readdirSync(ROUTES_DIR).filter((f) => f.endsWith(".md"))
  return files
    .map((file) => {
      const slug = file.replace(/\.md$/, "")
      const parsed = readMdFile(path.join(ROUTES_DIR, file))
      const data = parsed?.data || {}
      return {
        slug,
        title: data.title || slug,
        date: data.date || "",
        description: data.description || "",
        cover: data.cover || "",
        color: data.color || "#3b82f6",
        coordinates: (data.coordinates as [number, number][]) || [],
        tags: (data.tags as string[]) || [],
      } as Route
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
}

export function getRouteBySlug(slug: string): Route | null {
  return getAllRoutes().find((r) => r.slug === slug) || null
}

// ===== 读取所有日志 =====
export function getAllPosts(): Post[] {
  ensureContentDirs()
  if (!fs.existsSync(POSTS_DIR)) return []
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"))
  const posts = files
    .map((file) => {
      const slug = file.replace(/\.md$/, "")
      const parsed = readMdFile(path.join(POSTS_DIR, file))
      if (!parsed) return null
      const { data, content } = parsed
      return {
        slug,
        title: data.title || slug,
        date: data.date || "",
        route: data.route || "",
        location: data.location || "",
        coordinates: (data.coordinates as [number, number]) || undefined,
        tags: (data.tags as string[]) || [],
        cover: data.cover || "",
        content,
      } as Post
    })
    .filter(Boolean) as Post[]
  return posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""))
}

export function getPostBySlug(slug: string): Post | null {
  const posts = getAllPosts()
  return posts.find((p) => p.slug === slug) || null
}

export function getPostsByRoute(routeSlug: string): Post[] {
  return getAllPosts().filter((p) => p.route === routeSlug)
}

export function getRoutesWithPostCount(): RouteSummary[] {
  const routes = getAllRoutes()
  const allPosts = getAllPosts()
  return routes.map((route) => ({
    slug: route.slug,
    title: route.title,
    date: route.date,
    description: route.description,
    cover: route.cover,
    color: route.color,
    startPoint: route.coordinates.length > 0 ? route.coordinates[0] : undefined,
    postCount: allPosts.filter((p) => p.route === route.slug).length,
  }))
}

export function getAllTags(): TagCount[] {
  const tagMap = new Map<string, number>()
  getAllPosts().forEach((post) =>
    post.tags?.forEach((tag) => tagMap.set(tag, (tagMap.get(tag) || 0) + 1))
  )
  return Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
}

// ===== 全局统计 =====
export function getGlobalStats() {
  const routes = getAllRoutes()
  const posts = getAllPosts()
  const tags = getAllTags()
  let totalKm = 0
  for (const route of routes) {
    for (let i = 1; i < route.coordinates.length; i++) {
      const [lat1, lng1] = route.coordinates[i - 1]
      const [lat2, lng2] = route.coordinates[i]
      const R = 6371
      const dLat = ((lat2 - lat1) * Math.PI) / 180
      const dLng = ((lng2 - lng1) * Math.PI) / 180
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2
      totalKm += Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
    }
  }
  return {
    routeCount: routes.length,
    postCount: posts.length,
    tagCount: tags.length,
    totalKm,
  }
}
