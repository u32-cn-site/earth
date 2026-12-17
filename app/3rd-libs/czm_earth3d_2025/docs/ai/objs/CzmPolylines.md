# CzmPolylines

## 概述
CzmPolylines 是 3D 地球场景中的折线集合对象，继承自 CzmEarth3DObj。用于在三维地球上批量渲染和管理多条折线，支持为每条折线配置不同的颜色、宽度、弧线类型等属性。适用于需要同时显示多条路径、边界线或连接线的场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制折线集合是否可见
- **事件**: showChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型（相对于地面、椭球面等）
- **事件**: heightReferenceChanged

### polylinePropsArray
- **类型**: CzmPolylines.PropsType[]
- **默认值**: []
- **描述**: 折线属性数组，每个元素定义一条折线的属性
- **事件**: polylinePropsArrayChanged

### boundsInfo
- **类型**: BoundsInfo
- **默认值**: null
- **描述**: 折线集合的边界信息
- **事件**: boundsInfoChanged

### defaultWidth
- **类型**: number
- **默认值**: 1
- **描述**: 默认折线宽度
- **事件**: defaultWidthChanged

### defaultArcType
- **类型**: CzmArcType
- **默认值**: 'GEODESIC'
- **描述**: 默认弧线类型
- **事件**: defaultArcTypeChanged

### defaultGranularity
- **类型**: number
- **默认值**: Math.PI / 180
- **描述**: 默认粒度（弧度）
- **事件**: defaultGranularityChanged

### overrideHeight
- **类型**: number | null
- **默认值**: null
- **描述**: 覆盖所有折线的高度
- **事件**: overrideHeightChanged

### defaultColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 默认折线颜色（RGBA）
- **事件**: defaultColorChanged

### depthTest
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用深度测试
- **事件**: depthTestChanged

### ground
- **类型**: boolean
- **默认值**: false
- **描述**: 是否为地面折线
- **事件**: groundChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 层级顺序
- **事件**: zIndexChanged

### materialJson
- **类型**: CzmMaterialJsonType | null
- **默认值**: null
- **描述**: 材质 JSON 配置
- **事件**: materialJsonChanged

### classificationType
- **类型**: CzmNativePrimitive.ClassificationType | null
- **默认值**: null
- **描述**: 分类类型
- **事件**: classificationTypeChanged
- **说明**: 
  - **贴地模式（ground = true）**：控制贴附方式（TERRAIN=贴地, CESIUM_3D_TILE=贴模型, BOTH=两者都贴）
  - **非贴地模式（ground = false）**：控制着色方式（TERRAIN=着色到地形并支持地形遮挡, CESIUM_3D_TILE=着色到3D Tiles并支持模型遮挡, BOTH=两者都支持）
  - **null**：不启用分类功能

## 静态属性

### defaultPolylinePropsArray
- **类型**: CzmPolylines.PropsType[]
- **描述**: 默认折线属性数组示例

## 方法

### flyTo(options?)
- **参数**:
  - options.viewDistanceRatio: number (默认: 1.0) - 视距比例
  - options.duration: number (默认: 2.0) - 飞行时长（秒）
  - options.viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到折线集合的最佳观察位置
- **示例**:
  ```javascript
  await polylines.flyTo({
    viewDistanceRatio: 1.5,
    duration: 3.0
  });
  ```

### getPickedPolylinesIndex(pickedObj, czmPolylines?)
- **参数**:
  - pickedObj: CzmEarth3DPickedObj - 被拾取的折线对象
  - czmPolylines: CzmPolylines - 折线集合对象实例（静态方法调用时必需）
- **返回值**: number | null
- **描述**: 获取被拾取折线的索引
- **静态方法**: 是
- **示例**:
  ```javascript
  // 使用静态方法
  const index = CzmPolylines.getPickedPolylinesIndex(pickedObj, polylines);

  // 使用实例方法
  const index = polylines.getPickedPolylinesIndex(pickedObj);
  ```

## 特殊功能
- 批量渲染：支持同时渲染多条折线
- 相机飞行：支持 flyTo() 方法飞行到最佳视角
- 拾取：支持点击拾取单条折线
- 地面折线：支持贴地显示（ground = true）
- 默认属性：支持为所有折线设置默认宽度、颜色、弧线类型等
- 高度覆盖：支持统一覆盖所有折线的高度

## 类型定义

```javascript
export namespace CzmPolylines {
    export type PropsType = {
        lbhs: [number, number, number][];  // 折线点坐标数组
        width?: number;                      // 折线宽度
        arcType?: CzmArcType;                // 弧线类型
        granularity?: number;                 // 粒度
        color?: vmath.N4;                    // 颜色
    }
}
```

弧线类型 CzmArcType：
- 'GEODESIC': 大地线（最短路径）
- 'RHUMB': 恒向线（恒定方位角）
- 'NONE': 直线

## 使用示例

```javascript
// 创建折线集合对象
const { CzmPolylines } = czm_earth3d_2025.czm_earth3d_core;
const polylines = g_czmApps[0].createObjFromClass(CzmPolylines);

// 设置默认样式
polylines.defaultColor = [1, 0, 0, 1];  // 红色
polylines.defaultWidth = 2;
polylines.defaultArcType = 'GEODESIC';

// 添加多条折线
polylines.polylinePropsArray = [
  {
    lbhs: [[116.39, 39.9, 0], [116.40, 39.9, 0], [116.41, 39.91, 0]],
    width: 2,
    arcType: 'GEODESIC'
  },
  {
    lbhs: [[116.39, 39.8, 0], [116.40, 39.8, 0], [116.41, 39.81, 0]],
    width: 3,
    arcType: 'RHUMB'
  }
];

// 设置为地面折线
polylines.ground = true;

// 飞行到折线集合视角
await polylines.flyTo();

// 获取拾取的折线索引
const pickedIndex = CzmPolylines.getPickedPolylinesIndex(pickedObj);
if (pickedIndex !== null) {
  const polylineProps = polylines.polylinePropsArray[pickedIndex];
  console.log('拾取的折线属性:', polylineProps);
}
```
