### 2026-11-08 — 底圖改 OpenFreeMap Positron

- 問題：CARTO `light_all` raster tiles 開始要求 API key，未帶 key 會畫出「API KEY REQUIRED」浮水印，Hub 與行程路線圖都壞了
- 曾考慮：申請 CARTO／其他需 key 的商用底圖；改純 raster 替代源；維持舊 URL 並忽略浮水印
- 放棄原因：不想為靜態站管 key／secret；浮水印不可接受；另找 raster 仍可能再被收費閘住
- 現行方案：`js/basemap.js` 用 OpenFreeMap Positron（MapLibre style + `@maplibre/maplibre-gl-leaflet`），Hub（`js/hub.js`）與行程圖（`js/map.js`）共用；署名 OpenFreeMap／OpenMapTiles／OSM。仍用 Leaflet，否決 3D／SVG 地圖
- 驗證：`npm run build`；本機／preview 開 Hub 與任一趟路線圖，底圖無 API KEY 浮水印且 attribution 可見
