# HTML页面模板

创建新的CzmEarth3D页面时使用此模板。

## 基础模板

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CzmEarth3D 示例</title>

    <!-- 引入Cesium库 -->
    <script src="../scripts/czm/cesium_1.130/Cesium/Cesium.js"></script>
    <link rel="stylesheet" href="../scripts/czm/cesium_1.130/Cesium/Widgets/widgets.css" />

    <!-- 引入CzmEarth3D核心库 -->
    <script src="../czm_earth3d_core.js"></script>

    <style>
        * { margin: 0; padding: 0; }
        html, body { height: 100%; overflow: hidden; }
        #czm-earth-3d-container { width: 100%; height: 100%; }
    </style>
</head>
<body>
    <div id="czm-earth-3d-container"></div>
    <script>
        const { CzmEarth3DApp } = czm_earth3d_2025.czm_earth3d_core
        const app = new CzmEarth3DApp({
            container: document.getElementById('czm-earth-3d-container'),
            viewerConstructorOptions: {
                mapProjection: new Cesium.WebMercatorProjection(),
            }
        })
        window.g_czmApp = app
    </script>
</body>
</html>
```

## 说明

- 路径是相对于HTML文件的位置，根据实际目录结构调整
- `czm_earth3d_core.js` 引入后会产生全局变量 `czm_earth3d_2025`
- 创建 CzmEarth3DApp 后会自动注册到 `CzmEarth3DApp.instances`，同时产生全局变量 `g_czmApps`
