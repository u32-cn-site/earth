# CzmBs3ComSplinePath

## 概述
CzmBs3ComSplinePath 是基于三次贝塞尔复合曲线的路径对象，继承自 CzmEarth3DObj。通过一系列控制点生成平滑的三次贝塞尔曲线路径，适用于飞行轨迹、车辆行驶路径、河流流向等需要平滑曲线轨迹的场景。内部使用 CzmPolylinePath 和 CzmPath 实现路径的可视化和动画功能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制三次贝塞尔复合曲线路径是否可见
- **事件**: showChanged

### lbhs
- **类型**: vmath.N3[] ([number, number, number][])
- **默认值**: []
- **描述**: 路径控制点数组，每个点由经度、纬度和高度组成，至少需要2个控制点
- **事件**: lbhsChanged

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式，显示额外的调试信息（如控制点、切线等）
- **事件**: debugChanged

### xyzFuncOptions
- **类型**: vplotting.XyzBs3ComSplineOptionsType
- **默认值**: { curveRatio: 0.3, stepsNum: 20, loop: false }
- **描述**: 曲线选项，包括曲线比例、步数、循环等参数
- **事件**: xyzFuncOptionsChanged

### granularity
- **类型**: number
- **默认值**: 1 (弧度)
- **描述**: 路径的粒度，控制曲线的细分程度，值越小曲线越平滑
- **事件**: granularityChanged

### arcType
- **类型**: 'GEODESIC' | 'NONE' | 'RHUMB'
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型，'GEODESIC'为大地线，'NONE'为直线，'RHUMB'为恒向线
- **事件**: arcTypeChanged

### currentDistance
- **类型**: number
- **默认值**: 0
- **描述**: 当前距离位置，表示沿路径的距离（从起点开始，单位：米），范围从0到路径总长度
- **事件**: currentDistanceChanged

### leadTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径前瞻时间（毫秒），显示前方路径段
- **事件**: leadTimeChanged

### trailTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径尾迹时间（毫秒），显示历史路径段
- **事件**: trailTimeChanged

### polylineShow
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示路径折线
- **事件**: polylineShowChanged

### currentPoiShow
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示当前位置点
- **事件**: currentPoiShowChanged

### rotLerpMode
- **类型**: 'Lerp' | 'Prev' | 'Next'
- **默认值**: 'Lerp'
- **描述**: 旋转插值模式
- **事件**: rotLerpModeChanged

## 计算属性

### currentInfo
- **类型**: { index: number, position: [number, number, number], rotation: [number, number, number] } | null
- **描述**: 当前路径信息，包括索引、位置和旋转
- **事件**: currentInfoChanged

### currentIndex
- **类型**: number | null
- **描述**: 当前索引
- **事件**: currentIndexChanged

### currentPosition
- **类型**: [number, number, number] | null
- **描述**: 当前位置坐标
- **事件**: currentPositionChanged

### currentRotation
- **类型**: [number, number, number] | null
- **描述**: 当前旋转角度
- **事件**: currentRotationChanged

### totalDistance
- **类型**: number
- **描述**: 路径总距离（米）
- **事件**: totalDistanceChanged

### accumDistances
- **类型**: number[]
- **描述**: 累计距离数组
- **事件**: accumDistancesChanged

### player
- **描述**: 路径播放器对象

### polyline
- **描述**: 路径折线对象

### point
- **描述**: 当前位置点对象

## 方法

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式三次贝塞尔复合曲线路径创建流程，用户点击场景添加控制点
- **示例**:
```javascript
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);
await splinePath.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 1) - 飞行持续时间（秒）
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到B样条路径对象的最佳视角
- **示例**:
  ```javascript
  await splinePath.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 多点标绘：支持 MultiPointsCreator
- 路径动画：支持沿路径的移动动画
- 路径可视化：提供路径折线、当前位置点的显示控制

## 类型定义
```javascript
export namespace vplotting {
    export type XyzBs3ComSplineOptionsType = {
        curveRatio: number;  // 曲线比例，控制曲线弯曲程度
        stepsNum: number;     // 步数，控制曲线平滑度
        loop: boolean;        // 是否循环
    }
}
```

## 使用示例

### 基本用法
```javascript
// 创建三次贝塞尔复合曲线路径对象
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);

// 设置控制点
splinePath.lbhs = [
    [116.39, 39.9, 0],    // 控制点1
    [116.49, 39.95, 100], // 控制点2
    [116.59, 40.0, 200]   // 控制点3
];

// 调整曲线参数
splinePath.xyzFuncOptions = {
    curveRatio: 0.3,
    stepsNum: 20,
    loop: false
};

// 飞行到路径位置
await splinePath.flyTo();
```

### 交互式创建
```javascript
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);
try {
  await splinePath.create();
  console.log('曲线路径创建成功');
  // 设置曲线路径参数
  splinePath.xyzFuncOptions = {
    curveRatio: 0.3,
    stepsNum: 20,
    loop: false
  };
} catch (error) {
  console.log('用户取消了曲线路径创建');
}
```

### 显示路径段
```javascript
// 显示前方路径段
splinePath.leadTime = 5000;
splinePath.trailTime = 0;

// 显示历史路径段
splinePath.leadTime = 0;
splinePath.trailTime = 5000;

// 显示当前位置为中心的路径段
splinePath.leadTime = 2000;
splinePath.trailTime = 2000;
```

### 调整弧线类型
```javascript
// 设置为直线连接
splinePath.arcType = 'NONE';

// 设置为恒向线
splinePath.arcType = 'RHUMB';

// 设置为大地线（默认）
splinePath.arcType = 'GEODESIC';
```

### 指定通道创建
```javascript
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath1 = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath2 = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);

splinePath1.create('spline_channel_1');
splinePath2.create('spline_channel_2');
```
