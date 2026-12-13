# CzmEarth3DAssets 资源目录

本目录为 CzmEarth3D 项目提供各类静态资源，按类型分子目录管理。

> 大体积的 3D Tiles、地形、影像瓦片，Cesium 官方示例集 `SampleData`，GeoJSON 地理数据、`gltfs/mltr` 模型集合与 `misc/czm-wind-jsons` 风场数据，均已移至 u32-earth 官方资源库，通过 `${U32EarthOfficialAssetsDir}` 访问（`SampleData` 路径为 `${U32EarthOfficialAssetsDir}/cesium-samples/SampleData/…`，其余为 `${U32EarthOfficialAssetsDir}/default/…`）；本目录不再内置这些资源。

---

## gltfs/ — 3D 模型

### CesiumAir/ — Cesium 官方飞机模型

| 文件 | 说明 |
|------|------|
| `Cesium_Air.gltf` | 飞机模型（glTF 格式） |
| `Cesium_Air_0_8.gltf` | 飞机模型（glTF 0.8 规范版本） |
| `0_Cesium_Air.png` | 机体贴图 |
| `1_Cesium_Air_Prop.png` | 螺旋桨贴图 |

### 独立模型

| 文件 | 说明 |
|------|------|
| `running_jerry.glb` | 跑步的 Jerry 角色模型 |

## images/ — 图片资源

### gifs/

| 文件 | 说明 |
|------|------|
| `explode.gif` | 爆炸动画 |

### icons/

| 文件 | 说明 |
|------|------|
| `0.png` | 编号图标 0 |
| `1.png` | 编号图标 1 |
| `2.png` | 编号图标 2 |
| `3.png` | 编号图标 3 |
| `4.png` | 编号图标 4 |
| `5.png` | 编号图标 5 |
| `location.png` | 位置标记图标 |
| `location_small.png` | 位置标记图标（小尺寸） |
| `ship.png` | 船只图标 |
| `tree.png` | 树木图标 |

### misc/

| 文件 | 说明 |
|------|------|
| `radarScan.png` | 雷达扫描效果图 |
| `signal.png` | 信号图标 |
| `纹理坐标检查图.jpg` | UV 纹理坐标检查用图 |

### water-effects/ — 海水特效

| 文件 | 说明 |
|------|------|
| `waterNormals.jpg` | 水面法线贴图 |
| `earthspec.png` | 地球高光贴图 |
| `exmaple.js` | 海水特效创建示例代码（Cesium Primitive + 水材质） |

### pngs/

| 文件 | 说明 |
|------|------|
| `jerry.png` | Jerry 角色贴图 |

### svgs/

| 文件 | 说明 |
|------|------|
| `0.svg` | 编号图标 0（矢量） |
| `1.svg` | 编号图标 1（矢量） |
| `2.svg` | 编号图标 2（矢量） |
| `ship.svg` | 船只图标（矢量） |
| `tree.svg` | 树木图标（矢量） |

## misc/ — 杂项

| 文件 | 说明 |
|------|------|
| `czmEarth3dCallParentFunc.js` | iframe 与父页面（CzmEarth3D 主应用）的通信库，支持 iframe 调用父页面注册的函数 |
| `example_for_iframe_dlg.html` | iframe 对话框使用示例，演示如何在 iframe 中引入通信库并调用父页面函数 |
| `气体浓度变化.json` | 气体浓度扩散模拟数据，按时间步长（0ms-20000ms）记录经纬度坐标上的浓度值 |

## scripts/ — 第三方脚本库

| 路径 | 说明 |
|------|------|
| `cesium-wind/20250730/` | Cesium 风场可视化库（2025-07-30 版本，提供 UMD/ESM/CJS 三种格式） |
| `echarts/6.0/` | Apache ECharts 6.0 图表库（echarts.min.js） |
| `flvjs/1.6.2/` | flv.js v1.6.2，FLV 格式视频播放库 |
| `hlsjs/1.4.12/` | hls.js v1.4.12，HLS 流媒体播放库 |

## videos/ — 视频文件

| 文件 | 说明 |
|------|------|
| `big-buck-bunny_trailer.mp4` | Big Buck Bunny 开源动画预告片，用于视频功能演示 |
