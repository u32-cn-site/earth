# CzmPenSplinePath

## 概述
CzmPenSplinePath 是基于钢笔样条曲线的路径对象，继承自CzmEarth3DObj。通过控制点生成平滑的钢笔样条曲线路径，适用于手绘路径、自由曲线设计、艺术路径等需要自然平滑曲线轨迹的场景。内部使用CzmPolylinePath和CzmPath实现路径可视化和动画功能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: vmath.N3[]
- **默认值**: []
- **描述**: 控制点坐标数组 [经度,纬度,高度]，用于生成钢笔样条曲线
- **事件**: lbhsChanged

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式开关
- **事件**: debugChanged

### xyzFuncOptions
- **类型**: vplotting.XyzBs3ComSplineOptionsType
- **默认值**: { stepsNum: 20, loop: false }
- **描述**: 钢笔样条曲线参数配置
  - stepsNum: 步数，控制曲线平滑度
  - loop: 是否循环
- **事件**: xyzFuncOptionsChanged

### granularity
- **类型**: number
- **默认值**: 1
- **描述**: 路径粒度，控制路径插值精度
- **事件**: granularityChanged

### arcType
- **类型**: CzmPolyline.ArcType
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型，支持 GEODESIC(大地线)、NONE(直线)、RHUMB(恒向线)
- **事件**: arcTypeChanged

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
- **描述**: 交互式创建钢笔样条曲线路径，用户点击地球表面确定控制点
- **示例**:
  ```javascript
  const { CzmPenSplinePath } = czm_earth3d_2025.czm_earth3d_core;
  const penPath = g_czmApps[0].createObjFromClass(CzmPenSplinePath);
  await penPath.create();
  penPath.xyzFuncOptions = { stepsNum: 30, loop: false };
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1.0) - 视距比例
    - duration: number (默认: 1.0) - 飞行时长(秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到钢笔样条路径的最佳观察位置
- **示例**:
  ```javascript
  await penPath.flyTo();
  await penPath.flyTo({ viewDistanceRatio: 1.5, duration: 2.0 });
  ```

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 路径动画：支持沿路径移动动画
- 多点标绘：支持通过 MultiPointsCreator 交互式创建控制点

## 内部组件

### czmPolylinePath
内部的折线路径实现对象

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
// 创建钢笔样条曲线路径对象
const { CzmPenSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const penPath = g_czmApps[0].createObjFromClass(CzmPenSplinePath);

// 设置控制点
penPath.lbhs = [
    [116.39, 39.9, 0],
    [116.49, 39.95, 100],
    [116.59, 40.0, 200]
];

// 调整曲线参数
penPath.xyzFuncOptions = {
    stepsNum: 20,
    loop: false
};

// 显示当前位置点和路径线
penPath.currentPoiShow = true;
penPath.polylineShow = true;

// 设置路径动画显示范围
penPath.leadTime = 2000;
penPath.trailTime = 2000;

// 交互式创建控制点
// await penPath.create();

// 飞行到路径观察位置
// await penPath.flyTo();

// 销毁对象
app.destroyObj(penPath);
```
