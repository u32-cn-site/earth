# CzmObjCameraController

## 概述
CzmObjCameraController 是对象相机控制器，继承自 CzmEarth3DObj，提供绑定到对象属性的相机控制功能。对象相机控制器允许相机跟随指定对象的位置和旋转属性移动，实现相机与对象的同步。它可以用于创建跟随对象的相机效果、对象视角动画、第三人称视角等功能。

## 架构设计
- **内部实现**：使用 CzmCameraController 实现核心相机控制逻辑
- **属性代理模式**：通过代理属性提供简洁的 API 接口
- **双重访问方式**：既可以使用代理属性，也可以通过 cameraController getter 直接访问
- **动态绑定**：支持运行时更改绑定的对象和属性

## 属性

### enabled
- **类型**: boolean
- **默认值**: false
- **描述**: 是否启用对象相机控制器
- **事件**: enabledChanged
- **代理**: 直接引用 cameraController.enabled

### useLbh
- **类型**: boolean
- **默认值**: true
- **描述**: 是否使用对象的位置信息
- **事件**: useLbhChanged

### useHpr
- **类型**: boolean
- **默认值**: true
- **描述**: 是否使用对象的旋转信息
- **事件**: useHprChanged

### objIdAndPropName
- **类型**: ObjIdAndPropNameType | null
- **默认值**: null
- **描述**: 对象绑定配置，包含目标对象ID和属性名称
- **事件**: objIdAndPropNameChanged
- **结构**:
  ```typescript
  {
    id: string              // 目标对象的ID
    lbhPropName?: string    // 位置属性名称，默认为 'lbh'
    hprPropName?: string | null  // 旋转属性名称，默认为 'hpr'，设为 null 表示不绑定旋转
  }
  ```

### objId
- **类型**: string
- **默认值**: ''
- **描述**: 目标对象的ID（getter，从 objIdAndPropName 中提取）
- **事件**: objIdChanged

### cameraController
- **类型**: CzmCameraController
- **描述**: 内部相机控制器（getter），提供直接访问能力

### viewDistance
- **类型**: number | null
- **默认值**: null
- **描述**: 相机视距，控制相机与目标点之间的距离（米）
- **事件**: viewDistanceChanged
- **代理**: 直接引用 cameraController.viewDistance

### offsetHeight
- **类型**: number
- **默认值**: 0
- **描述**: 高度偏移量，控制相机在垂直方向上的偏移（米）
- **事件**: offsetHeightChanged
- **代理**: 直接引用 cameraController.offsetHeight

### offsetHpr
- **类型**: [number, number, number]
- **默认值**: [0, -60, 0]
- **描述**: 相机方向偏移，相对于对象方向的偏移（HPR格式：航向、俯仰、翻滚）
- **事件**: offsetHprChanged
- **代理**: 直接引用 cameraController.offsetHpr

### showTarget
- **类型**: boolean
- **默认值**: false
- **描述**: 是否在场景中显示相机目标点
- **事件**: showTargetChanged
- **代理**: 直接引用 cameraController.showTarget

### enabledHprInput
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用方向输入，控制是否允许用户通过输入改变相机方向
- **事件**: enabledHprInputChanged
- **代理**: 直接引用 cameraController.enabledHprInput

### enabledZoomInput
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用缩放输入，控制是否允许用户通过输入改变相机缩放
- **事件**: enabledZoomInputChanged
- **代理**: 直接引用 cameraController.enabledZoomInput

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
- **对象跟随**：相机实时跟随对象的位置和旋转变化
- **灵活配置**：支持单独使用对象位置或旋转信息
- **双重访问**：既可以使用代理属性，也可以直接访问内部控制器
- **动态绑定**：支持运行时更改绑定的对象和属性

## 使用示例

### 示例1：绑定到动态对象
```javascript
const { CzmObjCameraController, CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;

// 创建对象相机控制器
const controller = g_czmApps[0].createObjFromClass(CzmObjCameraController);

// 创建一个模型对象（例如：车辆、飞机等移动物体）
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);
// model.url = '${U32EarthOfficialAssetsDir}/default/gltfs/mltr/KJ2000.glb'; // 使用实际存在的模型文件
model.lbh = [116.39, 39.9, 0]; // 设置初始位置
model.hpr = [0, -30, 0];       // 设置初始旋转

// 绑定控制器的位置和旋转到模型对象
controller.objIdAndPropName = {
    id: model.id,            // 目标对象的ID
    // lbhPropName: 'lbh', // 位置属性名称, lbh是默认值，可以不设置
    // hprPropName: 'hpr'  // 旋转属性名称，hpr是默认值，可以不设置
};

// 启用控制器并配置相机参数
controller.viewDistance = 200;       // 相机距离模型2000米
controller.offsetHpr = [0, -45, 0];  // 相机向下倾斜45度
controller.showTarget = true;         // 显示目标点

controller.enabled = true;

```

### 示例2：绑定到路径

```javascript
const { CzmObjCameraController, CzmPolylinePath } = czm_earth3d_2025.czm_earth3d_core;

// 创建对象相机控制器
const controller = g_czmApps[0].createObjFromClass(CzmObjCameraController);

// 创建一个模型对象（例如：车辆、飞机等移动物体）
const path = g_czmApps[0].createObjFromClass(CzmPolylinePath);
path.lbhs = [
    [
        104.60262976136285,
        25.810338688767843,
        0
    ],
    [
        114.791752056754,
        27.555711823988176,
        4.656612873077393e-10
    ],
    [
        118.4880777805522,
        34.221080383812904,
        0
    ]
]

// 绑定控制器的位置和旋转到模型对象
controller.objIdAndPropName = {
    id: path.id,            // 目标对象的ID
    lbhPropName: 'currentLbh', // 位置属性名称, lbh是默认值，可以不设置
    hprPropName: 'currentHpr'  // 旋转属性名称，hpr是默认值，可以不设置
};

// 启用控制器并配置相机参数
controller.viewDistance = 20000;       // 相机距离模型2000米
controller.offsetHpr = [0, -45, 0];  // 相机向下倾斜45度
controller.showTarget = true;         // 显示目标点

controller.enabled = true;

path.player.show = true;
```
