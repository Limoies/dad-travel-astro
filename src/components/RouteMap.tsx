import { useEffect, useRef, useState } from "react"
import type { RouteSummary } from "@/types"

export default function RouteMap({ routes }: { routes: RouteSummary[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

  useEffect(() => {
    let destroyed = false

    async function initMap() {
      try {
        const L = await import("leaflet")

        if (destroyed || !containerRef.current) return

        // 修复图标
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        })

        const map = L.map(containerRef.current, {
          scrollWheelZoom: true,
          zoomControl: true,
        })

        L.tileLayer(
          "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
          {
            attribution: "&copy; 高德地图",
            subdomains: ["1", "2", "3", "4"],
          }
        ).addTo(map)

        // 起点标记
        const startIcon = L.divIcon({
          className: "",
          html: `<div style="width:20px;height:20px;background:#2d6a4f;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.2);"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        })

        const coords: [number, number][] = []
        routes.forEach((route) => {
          if (route.startPoint) {
            coords.push(route.startPoint)
            L.marker(route.startPoint, { icon: startIcon })
              .addTo(map)
              .bindTooltip(
                `<div style="font-size:12px;font-weight:600;color:#2d6a4f">${route.title}</div>`,
                { direction: "top", offset: [0, -10] }
              )
          }
        })

        // 自适应缩放
        if (coords.length > 0) {
          const bounds = L.latLngBounds(coords as any)
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 })
        } else {
          map.setView([35, 105], 4)
        }

        // 延迟触发 resize 确保容器正确渲染
        setTimeout(() => map.invalidateSize(), 100)

        ; (map as any).__astroMap = true
        if (!destroyed) setStatus("ready")
      } catch (e) {
        console.error("地图加载失败:", e)
        if (!destroyed) setStatus("error")
      }
    }

    setStatus("loading")
    initMap()

    return () => {
      destroyed = true
    }
  }, [routes])

  return (
    <div class="relative">
      <div
        ref={containerRef}
        class="h-[400px] w-full rounded-xl"
        style={{ zIndex: 0, minHeight: "400px" }}
      />

      {status === "loading" && (
        <div class="absolute inset-0 flex items-center justify-center rounded-xl bg-stone-50/80 text-sm text-subtle">
          <div class="flex flex-col items-center gap-2">
            <div class="h-5 w-5 animate-spin rounded-full border-2 border-pine/30 border-t-pine" />
            <span>加载地图中...</span>
          </div>
        </div>
      )}

      {status === "error" && (
        <div class="absolute inset-0 flex items-center justify-center rounded-xl bg-stone-50/80 text-sm text-subtle">
          <div class="flex flex-col items-center gap-2">
            <span class="text-lg">🗺️</span>
            <span>地图加载失败</span>
            <span class="text-xs">请检查网络连接</span>
          </div>
        </div>
      )}
    </div>
  )
}
