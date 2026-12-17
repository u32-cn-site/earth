# CzmPolygons

## 概述
CzmPolygons 是 3D 地球场景中的多边形集合对象，用于批量渲染和管理多个多边形。支持自定义填充颜色、轮廓样式、宽度等属性，提供统一的多边形属性配置选项。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制多边形集合是否可见
- **事件**: showChanged

### showOutline
- **类型**: boolean
- **默认值**: true
- **描述**: 控制多边形轮廓是否可见
- **事件**: showOutlineChanged

### showFill
- **类型**: boolean
- **默认值**: true
- **描述**: 控制多边形填充是否可见
- **事件**: showFillChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型（NONE、CLAMP_TO_GROUND、RELATIVE_TO_GROUND）
- **事件**: heightReferenceChanged

### polygonPropsArray
- **类型**: CzmPolygons.PropsType[]
- **默认值**: []
- **描述**: 多边形属性数组，每个元素包含一个多边形的配置
- **事件**: polygonPropsArrayChanged

### defaultOutlineWidth
- **类型**: number
- **默认值**: 1
- **描述**: 默认轮廓线宽度（像素）
- **事件**: defaultOutlineWidthChanged

### defaultArcType
- **类型**: CzmArcType
- **默认值**: "GEODESIC"
- **描述**: 默认弧线类型（GEODESIC、RHUMB、NONE）
- **事件**: defaultArcTypeChanged

### defaultGranularity
- **类型**: number
- **默认值**: Math.PI / 180
- **描述**: 默认粒度，控制多边形边的细分程度（弧度）
- **事件**: defaultGranularityChanged

### defaultPerPositionHeight
- **类型**: boolean
- **默认值**: false
- **描述**: 默认是否使用每个位置的高度
- **事件**: defaultPerPositionHeightChanged

### overrideHeight
- **类型**: number | null
- **默认值**: null
- **描述**: 覆盖高度，统一设置所有多边形的高度（米）
- **事件**: overrideHeightChanged

### defaultColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 0.6]
- **描述**: 默认多边形填充颜色 [r, g, b, a]，取值范围 0-1
- **事件**: defaultColorChanged

### defaultOutlineColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 默认多边形轮廓颜色 [r, g, b, a]，取值范围 0-1
- **事件**: defaultOutlineColorChanged

### depthTest
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用深度测试
- **事件**: depthTestChanged

### ground
- **类型**: boolean
- **默认值**: false
- **描述**: 是否为地面多边形
- **事件**: groundChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 层级顺序，值越大越显示在上层
- **事件**: zIndexChanged

### classificationType
- **类型**: CzmNativePrimitive.ClassificationType | null
- **默认值**: null
- **描述**: 分类类型
- **事件**: classificationTypeChanged

### materialJson
- **类型**: CzmMaterialJsonType | null
- **默认值**: null
- **描述**: 材质 JSON 配置
- **事件**: materialJsonChanged

### outlineMaterialJson
- **类型**: CzmMaterialJsonType | null
- **默认值**: null
- **描述**: 轮廓材质 JSON 配置
- **事件**: outlineMaterialJsonChanged

### boundsInfo
- **类型**: any
- **默认值**: null
- **描述**: 多边形集合边界信息，包含最小和最大经纬度范围
- **事件**: boundsInfoChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 2000) - 飞行时长(秒)
    - viewDistance: number (可选) - 固定视距（米）
- **返回值**: Promise<any> | null
- **描述**: 飞行到多边形集合最佳观察位置

### getPickedPolygonsIndex(pickedObj)
- **参数**:
  - pickedObj: CzmEarth3DPickedObj - 被拾取的多边形对象
- **返回值**: number | null
- **描述**: 获取拾取的多边形索引，对应 polygonPropsArray 中的索引
- **静态方法**: 是

## 特殊功能
- 相机飞行：支持 flyTo() 方法
- 拾取支持：支持多边形拾取
- 批量渲染：支持同时渲染多个多边形

## 类型定义

### CzmPolygons.PropsType
```javascript
export type PropsType = {
    lbhsArray: [number, number, number][][];
    outlineWidth?: number;
    arcType?: CzmArcType;
    granularity?: number;
    color?: vmath.N4;
    /** 多边形底部距离地表的高度（米），为null时以lbhsArray第一个位置点的高度为准 */
    height?: number | null;
    perPositionHeight?: boolean;
    /** 多边形顶部距离地表的高度（米），用于创建拉伸多边形，值必须大于height */
    extrudedHeight?: number | null;
    closeTop?: boolean | null;
    closeBottom?: boolean | null;
}
```

#### 拉伸多边形说明

当同时设置 `height` 和 `extrudedHeight` 时，会创建一个立体多边形：
- **height**: 多边形底部距离地表的高度（米）
- **extrudedHeight**: 多边形顶部距离地表的高度（米）
- **拉伸高度**: extrudedHeight - height

例如：
- `height: 100, extrudedHeight: 500` → 创建一个底部100米、顶部500米、拉伸高度400米的立体多边形
- `height: 0, extrudedHeight: 3000` → 创建一个从地面拉伸到3000米高的立体多边形

## 使用示例

### 创建多边形集合
```javascript
// 创建多边形集合对象
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

// 设置默认样式
polygons.defaultColor = [0, 0.5, 1, 0.6]; // 半透明蓝色填充
polygons.defaultOutlineColor = [1, 1, 1, 1]; // 白色轮廓
polygons.defaultOutlineWidth = 2;

// 添加多个多边形
polygons.polygonPropsArray = [
    {
        lbhsArray: [
            [[116.39, 39.9, 0], [116.40, 39.9, 0], [116.40, 39.91, 0], [116.39, 39.91, 0]]
        ],
        outlineWidth: 2,
        arcType: 'GEODESIC'
    },
    {
        lbhsArray: [
            [[116.41, 39.9, 0], [116.42, 39.9, 0], [116.42, 39.91, 0], [116.41, 39.91, 0]]
        ],
        outlineWidth: 3,
        arcType: 'RHUMB'
    }
];
```

### 使用覆盖高度
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

// 设置统一高度为 500 米
polygons.overrideHeight = 500;

// 所有多边形都会使用这个高度，忽略顶点的高度值
polygons.polygonPropsArray = [
    {
        lbhsArray: [
            [[116.39, 39.9, 0], [116.40, 39.9, 0], [116.40, 39.91, 0]]
        ]
    },
    {
        lbhsArray: [
            [[116.41, 39.9, 0], [116.42, 39.9, 0], [116.42, 39.91, 0]]
        ]
    }
];
```

### 创建拉伸多边形
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

// 创建立体多边形：从地面拉伸到3000米高度
polygons.polygonPropsArray = [
    {
        lbhsArray: [
            [[116.39, 39.9, 0], [116.42, 39.9, 0], [116.42, 39.92, 0], [116.39, 39.92, 0]]
        ],
        height: 0,              // 底部在地表
        extrudedHeight: 3000,  // 顶部在3000米
        color: [1, 0.3, 0.3, 0.6]
    },
    {
        lbhsArray: [
            [[116.44, 39.9, 1000], [116.47, 39.9, 1000], [116.47, 39.92, 1000], [116.44, 39.92, 1000]]
        ],
        height: 1000,           // 底部在1000米
        extrudedHeight: 5000,   // 顶部在5000米
        color: [0.3, 1, 0.3, 0.6]
    }
];
```

### 创建带孔多边形
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

polygons.polygonPropsArray = [
    {
        lbhsArray: [
            // 外轮廓
            [[116.404, 39.915, 100], [116.414, 39.915, 100], [116.414, 39.925, 100], [116.404, 39.925, 100]],
            // 孔洞
            [[116.408, 39.918, 100], [116.412, 39.918, 100], [116.412, 39.922, 100], [116.408, 39.922, 100]]
        ],
        outlineWidth: 2,
        arcType: 'GEODESIC'
    }
];
```

### 处理拾取事件
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

app.pickedObjChanged.add((pickedObj) => {
    if (pickedObj && pickedObj.obj === polygons) {
        const index = CzmPolygons.getPickedPolygonsIndex(pickedObj);
        if (index !== null) {
            console.log(`拾取了第 ${index} 个多边形`);
            const polygonProps = polygons.polygonPropsArray[index];
            // 处理拾取的多边形
        }
    }
});
```

### 飞行到多边形集合视角
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);
polygons.polygonPropsArray = [/* 多边形数据 */];

// 使用默认参数飞行
await polygons.flyTo();

// 自定义飞行参数
await polygons.flyTo({
    viewDistanceRatio: 1.5,
    duration: 3.0
});

// 使用固定视距飞行
await polygons.flyTo({
    viewDistance: 5000
});
```

### 使用自定义粒度
```javascript
const { CzmPolygons } = czm_earth3d_2025.czm_earth3d_core;
const polygons = g_czmApps[0].createObjFromClass(CzmPolygons);

// 设置默认粒度
polygons.defaultGranularity = Math.PI / 180; // 1度

// 或为单个多边形设置粒度
polygons.polygonPropsArray = [
    {
        lbhsArray: [
            [[116.39, 39.9, 0], [116.40, 39.9, 0], [116.40, 39.91, 0]]
        ],
        arcType: 'GEODESIC',
        granularity: Math.PI / 360 // 0.5度，更平滑
    }
];
```
