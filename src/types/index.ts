/** 路线信息 */
export interface Route {
  slug: string
  title: string
  date: string
  description: string
  cover?: string
  color?: string
  coordinates: [number, number][]
  tags?: string[]
}

/** 单篇日志 */
export interface Post {
  slug: string
  title: string
  date: string
  route: string
  location: string
  coordinates?: [number, number]
  tags?: string[]
  cover?: string
  content: string
}

/** 路线摘要（首页用） */
export interface RouteSummary {
  slug: string
  title: string
  date: string
  description: string
  cover?: string
  color?: string
  startPoint?: [number, number]
  postCount: number
}

/** 标签统计 */
export interface TagCount {
  tag: string
  count: number
}
