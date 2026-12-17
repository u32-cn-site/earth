# CzmPolygon

## 概述
CzmPolygon 是 3D 地球场景中的多边形对象，用于在三维空间中创建和管理多边形。支持自定义样式、高度、弧线类型等属性，可以显示为地面多边形或空中多边形，支持填充和轮廓显示，支持带孔多边形。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制多边形是否可见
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

### lbhsArray
- **类型**: [number, number, number][][]
- **默认值**: []
- **描述**: 多边形顶点坐标数组，每个多边形由多个经度、纬度、高度点组成。第一个数组表示外轮廓，后续数组表示孔洞
- **事件**: lbhsArrayChanged

### outlineWidth
- **类型**: number
- **默认值**: 1
- **描述**: 轮廓线宽度（像素）
- **事件**: outlineWidthChanged

### arcType
- **类型**: CzmArcType
- **默认值**: "GEODESIC"
- **描述**: 弧线类型（GEODESIC、RHUMB、NONE），控制多边形边的连接方式
- **事件**: arcTypeChanged

### granularity
- **类型**: number
- **默认值**: Math.PI * 2 / 360
- **描述**: 粒度，控制多边形边的细分程度（弧度）
- **事件**: granularityChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 0.6]
- **描述**: 多边形填充颜色 [r, g, b, a]，取值范围 0-1
- **事件**: colorChanged

### outlineColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 多边形轮廓颜色 [r, g, b, a]，取值范围 0-1
- **事件**: outlineColorChanged

### depthTest
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用深度测试，控制多边形是否参与深度遮挡
- **事件**: depthTestChanged

### ground
- **类型**: boolean
- **默认值**: false
- **描述**: 是否贴地，true 时多边形紧贴地球表面，顶点高度值无效
- **事件**: groundChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 多边形层级顺序，值越大越显示在上层
- **事件**: zIndexChanged

### classificationType
- **类型**: CzmNativePrimitive.ClassificationType | null
- **默认值**: null
- **描述**: 分类类型
- **事件**: classificationTypeChanged

### height
- **类型**: number | null
- **默认值**: null
- **描述**: 多边形高度（米），null 时使用顶点高度
- **事件**: heightChanged

### perPositionHeight
- **类型**: boolean
- **默认值**: false
- **描述**: 是否使用每个位置的高度
- **事件**: perPositionHeightChanged

### extrudedHeight
- **类型**: number | null
- **默认值**: null
- **描述**: 多边形挤出高度
- **事件**: extrudedHeightChanged

### closeTop
- **类型**: boolean | null
- **默认值**: null
- **描述**: 是否闭合顶部
- **事件**: closeTopChanged

### closeBottom
- **类型**: boolean | null
- **默认值**: null
- **描述**: 是否闭合底部
- **事件**: closeBottomChanged

### materialJson
- **类型**: CzmMaterialJsonType | null
- **默认值**: null
- **描述**: 材质 JSON 配置
- **事件**: materialJsonChanged

### boundsInfo
- **类型**: any
- **默认值**: null
- **描述**: 多边形边界信息，包含最小和最大经纬度范围
- **事件**: boundsInfoChanged

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在交互式创建中
- **事件**: creatingChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距（米）
- **返回值**: Promise<any> | null
- **描述**: 飞行到多边形最佳观察位置

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建多边形，用户点击多个点确定顶点

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 多点标绘：支持 MultiPointsCreator
- 带孔多边形：支持多边形孔洞

## 使用示例

### 创建普通多边形
```javascript
// 创建多边形对象
const { CzmPolygon } = czm_earth3d_2025.czm_earth3d_core;
const polygon = g_czmApps[0].createObjFromClass(CzmPolygon);

// 设置多边形顶点
polygon.lbhsArray = [
    [
        [116.404, 39.915, 100],
        [116.414, 39.915, 100],
        [116.414, 39.925, 100],
        [116.404, 39.925, 100]
    ]
];

// 设置样式
polygon.color = [0, 0.5, 1, 0.6]; // 蓝色半透明填充
polygon.outlineColor = [1, 1, 1, 1]; // 白色轮廓
polygon.outlineWidth = 2;
```

### 创建带孔多边形
```javascript
const { CzmPolygon } = czm_earth3d_2025.czm_earth3d_core;
const polygon = g_czmApps[0].createObjFromClass(CzmPolygon);

// 第一个数组是外轮廓，第二个数组是孔洞
polygon.lbhsArray = [
    // 外轮廓
    [
        [116.404, 39.915, 100],
        [116.414, 39.915, 100],
        [116.414, 39.925, 100],
        [116.404, 39.925, 100]
    ],
    // 孔洞
    [
        [116.408, 39.918, 100],
        [116.412, 39.918, 100],
        [116.412, 39.922, 100],
        [116.408, 39.922, 100]
    ]
];
```

### 交互式创建多边形
```javascript
const { CzmPolygon } = czm_earth3d_2025.czm_earth3d_core;
const polygon = g_czmApps[0].createObjFromClass(CzmPolygon);
try {
    await polygon.create();
    console.log('多边形创建成功');
    polygon.color = [1.0, 0.0, 0.0, 0.5]; // 半透明红色
    polygon.showOutline = true;
} catch (error) {
    console.log('用户取消了多边形创建');
}
```

### 创建贴地多边形
```javascript
const { CzmPolygon } = czm_earth3d_2025.czm_earth3d_core;
const polygon = g_czmApps[0].createObjFromClass(CzmPolygon);
polygon.ground = true; // 设置为贴地
polygon.lbhsArray = [
    [
        [116.404, 39.915, 0],
        [116.414, 39.915, 0],
        [116.414, 39.925, 0],
        [116.404, 39.925, 0]
    ]
];
polygon.color = [0, 1, 0, 0.6]; // 绿色半透明
```

### 飞行到多边形视角
```javascript
const { CzmPolygon } = czm_earth3d_2025.czm_earth3d_core;
const polygon = g_czmApps[0].createObjFromClass(CzmPolygon);
polygon.lbhsArray = [
    [
        [116.404, 39.915, 100],
        [116.414, 39.915, 100],
        [116.414, 39.925, 100],
        [116.404, 39.925, 100]
    ]
];

// 使用默认参数飞行
await polygon.flyTo();

// 自定义飞行参数
await polygon.flyTo({
    viewDistanceRatio: 1.2,
    duration: 1000
});
```
