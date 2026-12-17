# CzmCustomGroundRectangle

## 概述
CzmCustomGroundRectangle 是3D地球场景中的自定义地面矩形对象，用于在地形或模型上绘制矩形区域，支持纹理映射、旋转、颜色自定义和分类显示。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制地面矩形是否可见
- **事件**: showChanged

### rectangle
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 矩形范围 [west, south, east, north]，单位为度
- **事件**: rectangleChanged

### heading
- **类型**: number
- **默认值**: 0
- **描述**: 地面矩形的旋转角度，单位为度
- **事件**: headingChanged

### stHeading
- **类型**: number
- **默认值**: 0
- **描述**: 地面矩形纹理的旋转角度，单位为度
- **事件**: stHeadingChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 地面矩形的颜色 RGBA，每个分量范围 0-1
- **事件**: colorChanged

### classificationType
- **类型**: Cesium.ClassificationType
- **默认值**: Cesium.ClassificationType.BOTH
- **描述**: 分类类型（TERRAIN:仅地形, CESIUM_3D_TILE:仅模型, BOTH:两者都贴）
- **事件**: classificationTypeChanged

### czmTextureId
- **类型**: string
- **默认值**: ""
- **描述**: 地面矩形的纹理ID，用于指定使用的纹理
- **事件**: czmTextureIdChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 地面矩形的z-index，用于控制绘制顺序
- **事件**: zIndexChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到地面矩形的最佳观察位置

## 特殊功能
- 相机飞行：支持 flyTo() 方法
- 分类显示：支持地形、模型或两者都贴
- 纹理映射：支持自定义纹理和纹理旋转

## 使用示例

### 单纹理贴地

```javascript
const { CzmTexture } = czm_earth3d_2025.czm_earth3d_core;
const czmTexture = g_czmApps[0].createObjFromClass(CzmTexture);
// 从URL加载纹理
czmTexture.uri = '${CzmEarth3DAssets}/images/icons/0.png';

// 创建地面矩形对象
const { CzmCustomGroundRectangle } = czm_earth3d_2025.czm_earth3d_core;
const groundRect = g_czmApps[0].createObjFromClass(CzmCustomGroundRectangle);
// 设置矩形范围（北京天安门附近）
groundRect.rectangle = [116.39, 39.90, 116.41, 39.92];
// 设置颜色（半透明红色）
groundRect.color = [1, 0, 0, 0.5];
// 设置旋转角度
groundRect.heading = 0;  // 旋转45度
// 设置纹理旋转
groundRect.stHeading = 0;
// 设置分类类型（仅贴在地形上）
groundRect.classificationType = Cesium.ClassificationType.TERRAIN;
// 设置纹理ID
groundRect.czmTextureId = czmTexture.id;
// 设置绘制顺序
groundRect.zIndex = 10;

// 飞行到矩形视角
await groundRect.flyTo();
```

### 双纹理插值贴地

```javascript
const { CzmTexture } = czm_earth3d_2025.czm_earth3d_core;
const czmTexture = g_czmApps[0].createObjFromClass(CzmTexture);
// 从URL加载纹理
czmTexture.uri = '${CzmEarth3DAssets}/images/icons/0.png';

const { CzmTexture } = czm_earth3d_2025.czm_earth3d_core;
const czmTexture2 = g_czmApps[0].createObjFromClass(CzmTexture);
// 从URL加载纹理
czmTexture2.uri = '${CzmEarth3DAssets}/images/icons/1.png';

// 创建地面矩形对象
const { CzmCustomGroundRectangle } = czm_earth3d_2025.czm_earth3d_core;
const groundRect = g_czmApps[0].createObjFromClass(CzmCustomGroundRectangle);
// 设置矩形范围（北京天安门附近）
groundRect.rectangle = [116.39, 39.90, 116.41, 39.92];
// 设置颜色（半透明红色）
groundRect.color = [1, 0, 0, 0.5];
// 设置旋转角度
groundRect.heading = 0;  // 旋转45度
// 设置纹理旋转
groundRect.stHeading = 0;
// 设置分类类型（仅贴在地形上）
groundRect.classificationType = Cesium.ClassificationType.TERRAIN;
// 设置纹理ID
groundRect.czmTextureId = czmTexture.id;
// 设置纹理ID
groundRect.czmTexture2Id = czmTexture2.id;
// 设置插值参数
groundRect.ratioBetweenTextures = 0.5;
// 设置绘制顺序
groundRect.zIndex = 10;

// 飞行到矩形视角
await groundRect.flyTo();
```
