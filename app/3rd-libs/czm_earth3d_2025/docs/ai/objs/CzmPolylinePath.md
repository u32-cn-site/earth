# CzmPolylinePath

## 概述
CzmPolylinePath 是基于折线的路径对象，继承自CzmEarth3DObj。通过控制点生成折线路径，适用于测量路径、边界线、简单导航路径等需要直线连接的场景。内部使用CzmPath实现路径动画功能，支持大地线、直线、恒向线三种弧线类型。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### granularity
- **类型**: number
- **默认值**: 1
- **描述**: 路径粒度，控制路径插值精度，通常设为弧度值
- **事件**: granularityChanged

### lbhs
- **类型**: vmath.N3[]
- **默认值**: []
- **描述**: 控制点坐标数组 [经度,纬度,高度]，用于生成折线路径
- **事件**: lbhsChanged

### rotationRadius
- **类型**: number
- **默认值**: 200
- **描述**: 旋转半径，用于路径上的方向计算
- **事件**: rotationRadiusChanged

### arcType
- **类型**: CzmPolyline.ArcType
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型，支持三种类型：
  - GEODESIC: 大地线（地球表面最短路径）
  - NONE: 直线（3D空间直线）
  - RHUMB: 恒向线（保持恒定方位角的路径）
- **事件**: arcTypeChanged

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式开关
- **事件**: debugChanged

### currentDistance
- **类型**: number
- **默认值**: 0
- **描述**: 当前在路径上的距离位置，范围0到总距离
- **事件**: currentDistanceChanged

### currentPoiShow
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示当前位置点
- **事件**: currentPoiShowChanged

### leadTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径前瞻时间（毫秒），显示当前位置前方的路径段
- **事件**: leadTimeChanged

### trailTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径尾迹时间（毫秒），显示当前位置后方的路径段
- **事件**: trailTimeChanged

### polylineShow
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示路径折线
- **事件**: polylineShowChanged

### rotLerpMode
- **类型**: CzmPath.RotLerpModeType
- **描述**: 旋转插值模式
- **事件**: rotLerpModeChanged

### currentIndex
- **类型**: number | null
- **描述**: 当前路径点的索引
- **事件**: currentIndexChanged

### currentPosition
- **类型**: vmath.N3 | null
- **描述**: 当前位置坐标 [经度,纬度,高度]
- **事件**: currentPositionChanged

### currentRotation
- **类型**: vmath.Quat | null
- **描述**: 当前旋转四元数
- **事件**: currentRotationChanged

### accumDistances
- **类型**: number[]
- **描述**: 累积距离数组
- **事件**: accumDistancesChanged

### totalDistance
- **类型**: number
- **描述**: 路径总距离
- **事件**: totalDistanceChanged

### creating
- **类型**: boolean
- **描述**: 是否正在交互式创建中
- **事件**: creatingChanged

## 方法

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建折线路径，用户点击地球表面确定控制点
- **示例**:
  ```javascript
  const { CzmPolylinePath } = czm_earth3d_2025.czm_earth3d_core;
  const polylinePath = g_czmApps[0].createObjFromClass(CzmPolylinePath);
  await polylinePath.create();
  polylinePath.arcType = 'GEODESIC';
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1.0) - 视距比例
    - duration: number (默认: 1.0) - 飞行时长(秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到折线路径的最佳观察位置
- **示例**:
  ```javascript
  await polylinePath.flyTo();
  await polylinePath.flyTo({ viewDistance: 3000 });
  ```

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 路径动画：支持沿路径移动动画
- 多点标绘：支持通过 MultiPointsCreator 交互式创建控制点
- 弧线类型：支持 GEODESIC、NONE、RHUMB 三种类型

## 内部组件

### czmPath
内部的路径动画控制对象

### player
路径播放器

### polyline
路径折线显示对象

### point
当前点显示对象

## 使用示例

```javascript
// 创建折线路径对象
const { CzmPolylinePath } = czm_earth3d_2025.czm_earth3d_core;
const polylinePath = g_czmApps[0].createObjFromClass(CzmPolylinePath);

// 设置控制点
polylinePath.lbhs = [
    [116.39, 39.9, 0],
    [116.49, 39.95, 100],
    [116.59, 40.0, 200]
];

// 设置弧线类型和粒度
polylinePath.arcType = 'GEODESIC';
polylinePath.granularity = Math.PI / 180;

// 设置当前距离位置
polylinePath.currentDistance = 1000;

// 显示当前位置点和路径线
polylinePath.currentPoiShow = true;
polylinePath.polylineShow = true;

// 设置路径动画显示范围
polylinePath.leadTime = 2000;
polylinePath.trailTime = 2000;

// 交互式创建控制点
// await polylinePath.create();

// 飞行到路径观察位置
// await polylinePath.flyTo();

// 销毁对象
app.destroyObj(polylinePath);
```
