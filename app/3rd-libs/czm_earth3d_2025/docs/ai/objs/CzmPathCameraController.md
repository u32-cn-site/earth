# CzmPathCameraController

## 概述
CzmPathCameraController 是路径相机控制器，继承自 CzmEarth3DObj，用于控制相机沿着预定义路径移动。支持相机位置、方向和视距的控制，可用于创建飞行路径、场景漫游、动画演示等效果。

## 属性

### enabled
- **类型**: boolean
- **默认值**: false
- **描述**: 是否启用路径相机控制器，设置为true时控制器将根据路径控制相机位置和方向
- **事件**: enabledChanged

### usePathLbh
- **类型**: boolean
- **默认值**: true
- **描述**: 是否使用路径的位置信息，设置为true时相机将跟随路径上的位置点
- **事件**: usePathLbhChanged

### usePathHpr
- **类型**: boolean
- **默认值**: true
- **描述**: 是否使用路径的旋转信息，设置为true时相机将使用路径上的旋转方向
- **事件**: usePathHprChanged

### showTarget
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示目标点，设置为true时将在场景中显示相机目标点
- **事件**: showTargetChanged

### viewDistance
- **类型**: number
- **默认值**: 1000
- **描述**: 相机视距，控制相机与目标点之间的距离，单位为米
- **事件**: viewDistanceChanged

### offsetHeight
- **类型**: number
- **默认值**: 0
- **描述**: 高度偏移量，控制相机在垂直方向上的偏移，单位为米，正值向上，负值向下
- **事件**: offsetHeightChanged

### offsetHpr
- **类型**: [number, number, number]
- **默认值**: [0, -60, 0]
- **描述**: 相机方向偏移，控制相机相对于路径方向的偏移，使用HPR格式
- **事件**: offsetHprChanged

### enabledHprInput
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用方向输入，设置为true时允许用户通过输入控制相机方向
- **事件**: enabledHprInputChanged

### enabledZoomInput
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用缩放输入，设置为true时允许用户通过输入控制相机缩放
- **事件**: enabledZoomInputChanged

### path
- **类型**: CzmPath | (CzmEarth3DObj & { czmPath: CzmPath }) | null
- **默认值**: null
- **描述**: 相机控制的路径对象，可以是CzmPath实例或包含czmPath属性的对象
- **事件**: pathChanged

### pathId
- **类型**: string
- **默认值**: ''
- **描述**: 路径ID，用于通过ID获取路径对象，系统会自动查找对应的路径对象
- **事件**: pathIdChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1.0) - 视图距离比例
    - duration: number (默认: 1.0) - 飞行持续时间（秒）
    - viewDistance: number (可选) - 固定视图距离
- **返回值**: null
- **描述**: 飞行到自定义对象的最佳视角（抽象方法，子类需实现）

## 特殊功能
- 路径跟随：支持相机沿路径移动
- 灵活配置：支持单独使用路径位置或方向
- 多路径类型：支持CzmPath、CzmPolylinePath、CzmBs3ComSplinePath、CzmPenSplinePath等

## 使用示例

```javascript
// 创建路径相机控制器
const { CzmPathCameraController } = czm_earth3d_2025.czm_earth3d_core;
const pathCameraController = g_czmApps[0].createObjFromClass(CzmPathCameraController);

// 创建并设置路径（推荐方式，不指定id）
const { CzmPath } = czm_earth3d_2025.czm_earth3d_core;
const path = g_czmApps[0].createObjFromClass(CzmPath);
path.timePosRots = [
    [0, [116.39, 39.9, 0], [0, -30, 0]],
    [3000, [116.39, 29.9, 1000], [0, -30, 0]],
    [6000, [106.39, 29.9, 0], [0, -30, 0]]
];

// 设置路径ID
pathCameraController.pathId = path.id;

// 启用控制器
pathCameraController.enabled = true;

// 配置相机参数
pathCameraController.viewDistance = 2000;
pathCameraController.offsetHpr = [0, -45, 0];
pathCameraController.showTarget = true;

// 控制路径使用方式
pathCameraController.usePathLbh = true;
pathCameraController.usePathHpr = true;
```

```javascript
// 使用折线路径
const { CzmPolylinePath } = czm_earth3d_2025.czm_earth3d_core;
const polylinePath = g_czmApps[0].createObjFromClass(CzmPolylinePath);
polylinePath.lbhs = [
    [116.39, 39.9, 0],
    [116.49, 39.95, 100],
    [116.59, 40.0, 200]
];

const { CzmPathCameraController } = czm_earth3d_2025.czm_earth3d_core;
const pathCameraController = g_czmApps[0].createObjFromClass(CzmPathCameraController);
pathCameraController.pathId = polylinePath.id;
pathCameraController.enabled = true;
pathCameraController.viewDistance = 1500;
pathCameraController.offsetHpr = [0, -60, 0];
```

```javascript
// 使用三次贝塞尔复合曲线路径
const { CzmBs3ComSplinePath } = czm_earth3d_2025.czm_earth3d_core;
const splinePath = g_czmApps[0].createObjFromClass(CzmBs3ComSplinePath);
splinePath.lbhs = [
    [116.39, 39.9, 0],
    [116.49, 39.95, 100],
    [116.59, 40.0, 200]
];
splinePath.xyzFuncOptions = {
    curveRatio: 0.3,
    stepsNum: 20,
    loop: false
};

const { CzmPathCameraController } = czm_earth3d_2025.czm_earth3d_core;
const pathCameraController = g_czmApps[0].createObjFromClass(CzmPathCameraController);
pathCameraController.pathId = splinePath.id;
pathCameraController.enabled = true;
pathCameraController.viewDistance = 1200;
pathCameraController.offsetHpr = [0, -45, 0];
```

```javascript
// 动态更新路径
const { CzmPath } = czm_earth3d_2025.czm_earth3d_core;
const newPath = g_czmApps[0].createObjFromClass(CzmPath);
newPath.timePosRots = [
    [0, [117.39, 40.9, 0]],
    [3000, [117.39, 30.9, 1000]],
    [6000, [107.39, 30.9, 0]]
];

pathCameraController.pathId = newPath.id;

// 监听路径变化
pathCameraController.pathChanged.don(() => {
    console.log('路径已更新');
});
```
