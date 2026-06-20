import { useEffect, useRef, useState } from "react"

export default function RouteDetailMap({
  coordinates,
  color,
  title,
}: {
  coordinates: [number, number][]
  color: string
  title: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

  useEffect(() => {
    let destroyed = false

    async function initMap() {
      try {
        const L = await import("leaflet")

        if (destroyed || !containerRef.current) return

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

        // 路线折线
        L.polyline(coordinates as any, {
          color: color || "#2d6a4f",
          weight: 4,
          opacity: 0.7,
        }).addTo(map)

        // 起点标记
        const startIcon = L.divIcon({
          className: "",
          html: `<div style="width:20px;height:20px;background:#2d6a4f;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        })
        L.marker(coordinates[0], { icon: startIcon })
          .addTo(map)
          .bindTooltip(
            `<div style="font-size:11px;font-weight:600;color:#2d6a4f">起点 · ${title}</div>`,
            { direction: "top", offset: [0, -10] }
          )

        // 终点标记
        if (coordinates.length > 1) {
          const endIcon = L.divIcon({
            className: "",
            html: `<div style="width:16px;height:16px;background:#dc2626;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.2);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })
          L.marker(coordinates[coordinates.length - 1], { icon: endIcon })
            .addTo(map)
            .bindTooltip(`<div style="font-size:11px;color:#dc2626">终点</div>`, {
              direction: "top",
            })
        }

        // 自适应缩放
        const bounds = L.latLngBounds(coordinates as any)
        map.fitBounds(bounds, { padding: [60, 60] })

        setTimeout(() => map.invalidateSize(), 100)

        if (!destroyed) setStatus("ready")
      } catch (e) {
        console.error("路线地图加载失败:", e)
        if (!destroyed) setStatus("error")
      }
    }

    setStatus("loading")
    initMap()

    return () => {
      destroyed = true
    }
  }, [coordinates, color, title])

  return (
    <div class="relative">
      <div
        ref={containerRef}
        class="h-[450px] w-full rounded-xl"
        style={{ zIndex: 0, minHeight: "450px" }}
      />

      {status === "loading" && (
        <div class="absolute inset-0 flex items-center justify-center rounded-xl bg-stone-50/80 text-sm text-subtle">
          <div class="flex flex-col items-center gap-2">
            <div class="h-5 w-5 animate-spin rounded-full border-2 border-pine/30 border-t-pine" />
            <span>加载路线地图中...</span>
          </div>
        </div>
      )}

      {status === "error" && (
        <div class="absolute inset-0 flex items-center justify-center rounded-xl bg-stone-50/80 text-sm text-subtle">
          <div class="flex flex-col items-center gap-2">
            <span class="text-lg">🗺️</span>
            <span>地图加载失败</span>
            <span class="text-xs">可能是网络问题，但不影响浏览游记内容</span>
          </div>
        </div>
      )}
    </div>
  )
}
