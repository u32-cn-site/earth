# CzmPath

## 概述
CzmPath 是3D地球场景中的路径对象，继承自 CzmEarth3DObj。路径由一系列时间戳、位置和可选的旋转信息组成，可以用于模拟物体沿路径移动、路径漫游、路径分析等场景。提供路径创建、编辑、查询和动画播放等功能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制路径是否可见
- **事件**: showChanged

### currentPoiShow
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示当前位置点
- **事件**: currentPoiShowChanged

### timePosRots
- **类型**: TimePosRotType[] | null
- **默认值**: null
- **描述**: 路径数据数组，包含时间戳、位置和可选的旋转信息
- **事件**: timePosRotsChanged

### autoComputeTimeFromTimePosRots
- **类型**: boolean
- **默认值**: true
- **描述**: 是否根据路径控制点自动计算时间戳
- **事件**: autoComputeTimeFromTimePosRotsChanged

### leadTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径前瞻时间（毫秒），控制显示路径的前瞻范围
- **事件**: leadTimeChanged

### trailTime
- **类型**: number
- **默认值**: 0
- **描述**: 路径尾迹时间（毫秒），控制显示已走过的路径长度
- **事件**: trailTimeChanged

### polylineShow
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示路径折线
- **事件**: polylineShowChanged

### rotLerpMode
- **类型**: 'Lerp' | 'Prev' | 'Next'
- **默认值**: 'Lerp'
- **描述**: 姿态的插值方式
- **事件**: rotLerpModeChanged

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式
- **事件**: debugChanged

### dataText
- **类型**: string
- **默认值**: ""
- **描述**: 给定文本来解析数据
- **事件**: dataTextChanged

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

### getCurrent(timeStamp)
- **参数**:
  - timeStamp: number - 要查询的时间戳（毫秒）
- **返回值**: { index: number, position: [number, number, number], rotation: [number, number, number] }
- **描述**: 获取指定时间戳的路径信息
- **示例**:
  ```javascript
  const pathInfo = path.getCurrent(1500);
  console.log('当前位置索引:', pathInfo.index);
  console.log('当前位置坐标:', pathInfo.position);
  console.log('当前旋转角度:', pathInfo.rotation);
  ```

### subPath(startTimeStamp, stopTimeStamp)
- **参数**:
  - startTimeStamp: number - 子路径的起始时间戳（毫秒）
  - stopTimeStamp: number - 子路径的结束时间戳（毫秒）
- **返回值**: CzmPath
- **描述**: 提取路径的子路径段
- **示例**:
  ```javascript
  const subPath = path.subPath(1000, 5000);
  ```

### computeRotIfUndefinedUsingPrevLine(force?)
- **参数**:
  - force: boolean (默认: false) - 是否强制重新计算所有控制点的旋转角度
- **返回值**: CzmPath
- **描述**: 使用前一线段方向计算未定义的旋转角度
- **示例**:
  ```javascript
  path.computeRotIfUndefinedUsingPrevLine();
  ```

### computeRotIfUndefinedUsingNextLine(force?)
- **参数**:
  - force: boolean (默认: false) - 是否强制重新计算所有控制点的旋转角度
- **返回值**: CzmPath
- **描述**: 使用后一线段方向计算未定义的旋转角度
- **示例**:
  ```javascript
  path.computeRotIfUndefinedUsingNextLine();
  ```

### computeRotIfUndefinedUsingLerp(force?)
- **参数**:
  - force: boolean (默认: false) - 是否强制重新计算所有控制点的旋转角度
- **返回值**: CzmPath
- **描述**: 使用线性插值计算未定义的旋转角度，创建平滑的旋转过渡效果
- **示例**:
  ```javascript
  path.computeRotIfUndefinedUsingLerp();
  ```

### addAroundPoints(intervalDistance, reserveOrigin)
- **参数**:
  - intervalDistance: number - 新增控制点之间的间隔距离（米）
  - reserveOrigin: boolean - 是否保留原始控制点
- **返回值**: CzmPath
- **描述**: 在控制点周边增加新的控制点，提高路径密度
- **示例**:
  ```javascript
  path.addAroundPoints(100, true);
  ```

### subdivide(arcType?, granularity?)
- **参数**:
  - arcType: 'GEODESIC' | 'NONE' | 'RHUMB' (默认: 'GEODESIC') - 弧线类型
  - granularity: number (默认: Math.PI/180) - 粒度（弧度）
- **返回值**: CzmPath
- **描述**: 对路径进行细分，增加控制点数量以提高路径精度
- **示例**:
  ```javascript
  path.subdivide("GEODESIC", Math.PI / 180);
  ```

### computeTimeFromTimePosRots()
- **返回值**: CzmPath
- **描述**: 根据路径控制点自动计算时间戳，确保路径动画速度保持一致
- **示例**:
  ```javascript
  path.computeTimeFromTimePosRots();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 1) - 飞行持续时间（秒）
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到路径对象的最佳视角
- **示例**:
  ```javascript
  await path.flyTo();
  ```

### clampToHeightMostDetailed()
- **返回值**: Promise<void>
- **描述**: 异步方法，调整所有低于地面的位置点的高度到地面。只有低于地面的位置点才会被调整，如果本身就在空中的点，不会被调整。如果希望所有点都被调整，可以先调用impl.setAllHeights(0)，然后再调用本方法
- **示例**:
  ```javascript
  await path.clampToHeightMostDetailed();
  ```

### clampToHeight()
- **返回值**: void
- **描述**: 同步方法，调整所有低于地面的位置点的高度到地面。只有低于地面的位置点才会被调整，如果本身就在空中的点，不会被调整。如果希望所有点都被调整，可以先调用impl.setAllHeights(0)，然后再调用本方法。注意：如果点数很多，可能会引起程序卡顿
- **示例**:
  ```javascript
  path.clampToHeight();
  ```

### attchObj(obj, propNames?)
- **参数**:
  - obj: CzmEarth3DObj - 要附加的对象
  - propNames: { lbhPropName?: string, hprPropName?: string } (可选) - 属性名称配置
    - lbhPropName: string (默认: 'lbh') - 位置属性名
    - hprPropName: string (默认: 'hpr') - 旋转属性名
- **返回值**: () => void - 返回一个取消附加的函数
- **描述**: 将对象附加到路径上，使对象跟随路径当前位置和旋转移动。返回的函数可用于取消附加
- **示例**:
  ```javascript
  // 将模型附加到路径
  const model = app.createObjFromClass(CzmModel);
  const detach = path.attchObj(model);
  
  // 取消附加
  detach();
  
  // 使用自定义属性名
  const customDetach = path.attchObj(obj, {
    lbhPropName: 'position',
    hprPropName: 'rotation'
  });
  ```

### setTimePosRotsSample()
- **返回值**: void
- **描述**: 设置示例路径数据
- **示例**:
  ```javascript
  path.setTimePosRotsSample();
  ```

## 特殊功能
- 路径数据管理：支持时间-位置-旋转数据的设置和获取
- 路径可视化：提供路径折线、当前位置点的显示控制
- 路径动画：支持沿路径的移动动画，可控制前进和后退时间
- 路径计算：提供路径总长度、累计距离、当前位置等计算功能
- 路径编辑：支持路径细分、姿态计算、点添加等编辑操作

## 类型定义
```javascript
export namespace CzmPath {
    export type TimePosRotType = [
        timeStamp: number,
        position: [longitude: number, latitude: number, height: number],
        rotation?: [heading: number, pitch: number, roll: number] | undefined
    ];
    export type RotLerpModeType = 'Lerp' | 'Prev' | 'Next';
}
```

## 使用示例

### 基本用法
```javascript
// 创建路径对象
const { CzmPath } = czm_earth3d_2025.czm_earth3d_core;
const path = g_czmApps[0].createObjFromClass(CzmPath);

// 设置路径数据
path.timePosRots = [
    [0, [116.39, 39.9, 0]],
    [3000, [116.39, 29.9, 0]],
    [6000, [106.39, 29.9, 0]]
];

// 获取当前位置
const currentPos = path.currentPosition;
console.log('当前位置:', currentPos);
```

### 显示路径段
```javascript
// 显示当前位置前方5000毫秒的路径段
path.leadTime = 5000;
path.trailTime = 0;

// 显示完整路径
path.leadTime = 0;
path.trailTime = 0;

// 显示当前位置前后各3000毫秒的路径段
path.leadTime = 3000;
path.trailTime = 3000;
```

### 计算旋转角度
```javascript
// 使用前一线段方向计算未定义的旋转角度
path.computeRotIfUndefinedUsingPrevLine();

// 使用后一线段方向计算未定义的旋转角度
path.computeRotIfUndefinedUsingNextLine();

// 使用线性插值计算未定义的旋转角度
path.computeRotIfUndefinedUsingLerp();

// 强制重新计算所有控制点的旋转角度
path.computeRotIfUndefinedUsingLerp(true);
```

### 路径细分
```javascript
// 使用默认参数对路径进行细分（大地线，1度粒度）
path.subdivide();

// 使用直线连接和更精细的粒度进行细分
path.subdivide("NONE", Math.PI / 360);

// 在原始控制点周围每100米添加一个新控制点
path.addAroundPoints(100, true);
```

### 提取子路径
```javascript
// 从原始路径中提取时间戳1000到5000毫秒之间的子路径
const subPath = path.subPath(1000, 5000);

// 提取路径的前半段
const totalTime = path.totalDistance / path.player.speed;
const firstHalfPath = path.subPath(0, totalTime / 2);
```

### 创建高精度路径
```javascript
function createHighQualityPath(originalPath) {
  const qualityPath = originalPath.subPath(0, getTotalTime(originalPath));
  qualityPath.subdivide("GEODESIC", Math.PI / 360);
  qualityPath.computeRotIfUndefinedUsingLerp();
  return qualityPath;
}

const highPrecisionPath = createHighQualityPath(originalPath);
```

### 自动计算时间戳
```javascript
// 手动触发时间戳计算
path.computeTimeFromTimePosRots();

// 在修改路径数据后重新计算时间戳
function updatePathWithNewPoints(path, newPoints) {
  path.autoComputeTimeFromTimePosRots = false;
  path.timePosRots = newPoints;
  path.computeTimeFromTimePosRots();
  path.autoComputeTimeFromTimePosRots = true;
  return path;
}
```

### 获取指定时间位置
```javascript
// 获取时间戳为1500毫秒时的路径信息
const pathInfo = path.getCurrent(1500);
console.log('当前位置索引:', pathInfo.index);
console.log('当前位置坐标:', pathInfo.position);
console.log('当前旋转角度:', pathInfo.rotation);
```

### 地面贴合
```javascript
// 异步方法：将路径贴合到地面（推荐）
await path.clampToHeightMostDetailed();

// 同步方法：将路径贴合到地面（点多时可能卡顿）
path.clampToHeight();

// 先将所有点高度设为0，再贴合到地面
path.impl.setAllHeights(0);
await path.clampToHeightMostDetailed();
```

### 附加对象到路径
```javascript
// 创建一个模型对象
const model = app.createObjFromClass(CzmModel);
model.uri = 'path/to/model.gltf';

// 将模型附加到路径，使其跟随路径移动
const detach = path.attchObj(model);

// 播放路径动画
path.player.playing = true;

// 不需要时取消附加
detach();

// 使用自定义属性名附加对象
const customObj = {
  position: [116.39, 39.9, 0] as [number, number, number] | null,
  rotation: [0, 0, 0] as [number, number, number] | null
};
const customDetach = path.attchObj(customObj as any, {
  lbhPropName: 'position',
  hprPropName: 'rotation'
});
```

### 创建贴合地面的路径
```javascript
async function createGroundClampedPath(app) {
  const path = app.createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmPath);
  
  // 设置路径控制点（高度为0）
  path.timePosRots = [
    [0, [116.39, 39.9, 0]],
    [3000, [116.40, 39.91, 0]],
    [6000, [116.41, 39.92, 0]]
  ];
  
  // 贴合到地面
  await path.clampToHeightMostDetailed();
  
  // 计算旋转角度
  path.computeRotIfUndefinedUsingLerp();
  
  return path;
}
```

### 创建跟随路径的对象
```javascript
async function createObjectFollowingPath(app) {
  const path = app.createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmPath);
  
  // 设置路径数据
  path.timePosRots = [
    [0, [116.39, 39.9, 0], [0, 0, 0]],
    [3000, [116.40, 39.91, 0], [90, 0, 0]],
    [6000, [116.41, 39.92, 0], [180, 0, 0]]
  ];
  
  // 创建车辆模型
  const vehicle = app.createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmModelPrimitive);
  vehicle.fromGltfAsyncOptions = {
    scale: 0.01,
    minimumPixelSize: 50
  };
  
  // 将车辆附加到路径
  path.attchObj(vehicle);
  
  // 播放路径动画
  path.player.playing = true;
  
  return { path, vehicle };
}
```
