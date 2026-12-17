# CzmModelPrimitive

## 概述

CzmModelPrimitive是CzmEarth3DObj的派生类，用于在3D地球场景中创建和管理GLTF格式的3D模型图元对象。支持加载GLTF/GLB格式的3D模型，并提供丰富的模型属性配置选项，如位置、缩放、旋转、颜色、轮廓、动画等。

主要功能：
- 创建和管理3D地球上的模型图元对象
- 支持加载GLTF/GLB格式的3D模型
- 支持自定义模型位置、缩放、旋转等变换属性
- 支持模型颜色、材质、轮廓、自定义着色器等视觉效果设置
- 支持模型动画控制和播放
- 支持模型拾取和交互
- 支持相机飞行到模型最佳视角
- 支持视距范围控制
- 支持高度参考（贴地/贴对象/绝对高度）

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制模型是否可见
- **事件**: showChanged

### showPoint
- **类型**: boolean
- **默认值**: false
- **描述**: 控制模型位置点是否可见
- **事件**: showPointChanged

### url
- **类型**: string
- **默认值**: '${U32EarthOfficialAssetsDir}/cesium-samples/SampleData/models/CesiumAir/Cesium_Air.glb'
- **描述**: 模型文件URL地址，支持GLTF/GLB格式的模型文件
- **事件**: urlChanged

### fromGltfAsyncOptions
- **类型**: CzmModelPrimitive.FromGltfAsyncOptionsType | null
- **默认值**: null
- **描述**: GLTF模型异步加载选项，包含模型的各种视觉属性配置。注意：需要整体赋值，不能单独修改内部属性
- **事件**: fromGltfAsyncOptionsChanged

**重要提示**：如果设置了fromGltfAsyncOptions的minimumPixelSize属性，不要使用scale属性来缩放模型，而要使用fromGltfAsyncOptions的scale属性。

### initModelScriptParser
- **类型**: ScriptParser<(model: Cesium.Model, czmModelPrimitive: CzmModelPrimitive) => void>
- **默认值**: 新建的ScriptParser实例
- **描述**: 模型初始化脚本解析器，用于解析和执行模型初始化脚本

### initModelFuncStr
- **类型**: string
- **默认值**: ""
- **描述**: 模型初始化函数字符串，该函数将在模型加载完成后被调用。函数接收Cesium.Model和CzmModelPrimitive两个参数
- **事件**: initModelFuncStrChanged

### initModelFunc
- **类型**: ((model: Cesium.Model, czmModelPrimitive: CzmModelPrimitive) => void) | null
- **默认值**: null
- **描述**: 模型初始化函数，该函数将在模型加载完成后被调用
- **事件**: initModelFuncChanged

### dynamicLbh
- **类型**: DynamicLbh
- **默认值**: 由heightReferenceListener创建的动态lbh对象
- **描述**: 动态位置对象，支持高度参考模式（贴地/贴对象/绝对高度）

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式，控制模型如何贴合地形
- **事件**: heightReferenceChanged

### viewDistanceRange
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 视距范围，控制模型在特定距离范围内可见，格式为[最小距离, 最大距离]，单位为米。当相机与模型的距离在此范围内时，模型才可见
- **事件**: viewDistanceRangeChanged

### viewDistanceRangeComputing
- **类型**: ViewDistanceRangeComputing
- **默认值**: 新建的ViewDistanceRangeComputing实例
- **描述**: 视距范围计算对象

### lbh
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型位置 [经度, 纬度, 高度]，单位：度、度、米
- **事件**: lbhChanged

### modelMatrixComputing
- **类型**: ModelMatrixComputing
- **默认值**: 新建的ModelMatrixComputing实例（initialRotation为'xForwardzUp'）
- **描述**: 模型矩阵计算对象，用于计算和管理模型的变换矩阵

### modelMatrixConfig
- **类型**: ModelMatrixComputing.OptConfigType
- **默认值**: { initialRotation: 'xForwardzUp' }
- **描述**: 模型矩阵计算配置选项
- **事件**: modelMatrixConfigChanged

### hpr
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型的航向、俯仰、翻滚角度 [heading, pitch, roll]，单位：度
  - heading: 绕Z轴旋转，范围0-360度
  - pitch: 绕Y轴旋转，范围-90到90度
  - roll: 绕X轴旋转，范围-180到180度
- **事件**: hprChanged

### scale
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型的缩放比例 [x, y, z]，1表示原始大小，大于1表示放大，小于1表示缩小
- **事件**: scaleChanged

### modelMatrix
- **类型**: vmath.N16 | null
- **默认值**: null
- **描述**: 模型的4x4变换矩阵（列主序，16个元素），包含位置、旋转和缩放信息
- **事件**: modelMatrixChanged

### localXyz
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型的局部坐标位置 [x, y, z]
- **事件**: localXyzChanged

### localHpr
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型的局部旋转角度 [heading, pitch, roll]
- **事件**: localHprChanged

### localScale
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 模型的局部缩放比例 [x, y, z]
- **事件**: localScaleChanged

### singlePointCreator
- **类型**: SinglePointCreator
- **默认值**: 新建的SinglePointCreator实例
- **描述**: 单点创建器，用于交互式创建模型

### pointsCreator
- **类型**: PointsCreator
- **默认值**: singlePointCreator的pointsCreator
- **描述**: 点创建器

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在进行交互式创建
- **事件**: creatingChanged

### impl
- **类型**: CzmModelPrimitiveImpl
- **默认值**: 新建的CzmModelPrimitiveImpl实例
- **描述**: 模型图元实现对象

### nativeModel
- **类型**: Cesium.Model | undefined
- **默认值**: undefined
- **描述**: Cesium原生模型对象，可直接访问Cesium模型的API
- **事件**: nativeModelChanged

## 方法

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建模型，用户点击地球表面确定位置
- **示例**:
  ```javascript
  const model = app.createObjFromClass(CzmModelPrimitive);
  await model.create();
  ```

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistance: number (可选) - 视图距离，单位米
    - viewDistanceRatio: number (默认: 3) - 如果未指定viewDistance，将使用模型包围球半径的3倍
    - duration: number (默认: 1000) - 飞行时间，单位毫秒
- **返回值**: CzmFlyToPromiseType | null - 如果模型位置未设置则返回null
- **描述**: 控制相机飞行到模型的最佳观察位置
- **示例**:
  ```javascript
  model.flyTo({ viewDistance: 1000, duration: 2000 });
  ```

## 特殊功能
- **交互式创建**：支持create()方法，用户点击地球表面确定模型位置
- **相机飞行**：支持flyTo()方法，自动计算最佳观察距离并飞行到合适视角
- **模型动画**：支持通过fromGltfAsyncOptions的gltfCallback获取动画信息并控制动画播放
- **初始化回调**：支持initModelFuncStr和initModelFunc两种方式设置模型加载完成后的初始化逻辑
- **自定义着色器**：支持通过fromGltfAsyncOptions设置customShader来自定义着色器
- **视距控制**：支持viewDistanceRange属性，控制模型在特定距离范围内可见
- **高度参考**：支持heightReference属性，可设置贴地、贴对象、绝对高度等模式

## 类型定义

```javascript
export namespace CzmModelPrimitive {
  /**
   * GLTF模型异步加载选项类型
   * 该类型定义了从GLTF文件加载3D模型时可配置的选项集合
   * 直接使用Cesium.Model.fromGltfAsync的参数类型（去掉url参数）
   * 
   * Cesium官方文档：https://cesium.com/learn/cesiumjs/ref-doc/Model.html#.fromGltfAsync
   */
  export type FromGltfAsyncOptionsType = Omit<Parameters<typeof Cesium.Model.fromGltfAsync>[0], 'url'>
}
```

**FromGltfAsyncOptionsType主要选项包括**：
- **modelMatrix**: Cesium.Matrix4 - 模型变换矩阵
- **scale**: number - 缩放比例
- **minimumPixelSize**: number - 最小像素大小
- **maximumScale**: number - 最大缩放比例
- **color**: Cesium.Color - 模型颜色
- **silhouetteColor**: Cesium.Color - 轮廓颜色
- **silhouetteSize**: number - 轮廓大小
- **id**: string | number - 模型标识符
- **allowPicking**: boolean - 是否允许拾取
- **incrementallyLoadTextures**: boolean - 是否增量加载纹理
- **clampAnimations**: boolean - 是否限制动画
- **shadows**: Cesium.ShadowMode - 阴影设置
- **customShader**: Cesium.CustomShader - 自定义着色器
- **gltfCallback**: (gltf: any) => void - GLTF加载完成回调，可用于获取动画信息

## 预设

该类包含预设配置，可以通过以下方式使用：
```javascript
// 静态方法使用（完整类路径）
czm_earth3d_2025.czm_earth3d_core.CzmModelPrimitive.setPreset(model, czm_earth3d_2025.czm_earth3d_core.CzmModelPrimitive.presets.xxx);

// 实例方法使用
const model = app.createObjFromClass(CzmModelPrimitive);
model.setPreset(model.presets.xxx);
```

## 使用示例

### 基本使用

```javascript
// 创建模型图元对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const modelPrimitive = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 设置模型文件URL
modelPrimitive.url = '${CzmEarth3DAssets}/gltfs/CesiumAir/Cesium_Air.gltf';

// 设置模型位置（经度、纬度、高度）
modelPrimitive.lbh = [116.39, 39.9, 0];

// 设置模型缩放
modelPrimitive.scale = [1.0, 1.0, 1.0];

// 设置模型旋转（航向、俯仰、翻滚）
modelPrimitive.hpr = [0, 0, 0];

// 飞行到模型视角
modelPrimitive.flyTo();
```

### 设置GLTF加载选项

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);
model.url = '${U32EarthOfficialAssetsDir}/cesium-samples/SampleData/models/CesiumMilkTruck/CesiumMilkTruck.glb';
model.lbh = [116.39, 39.9, 10];

// 设置GLTF加载选项
model.fromGltfAsyncOptions = {
  color: new Cesium.Color(1, 0, 0, 1),
  scale: 100,              // 缩放比例
  maximumScale: 1000,       // 最大缩放
  minimumPixelSize: 30,     // 最小像素大小
  silhouetteSize: 1,        // 轮廓大小
  // 轮廓颜色（白色）
  silhouetteColor: new Cesium.Color(1, 1, 1, 1),
};

// 注意：fromGltfAsyncOptions需要整体赋值，以下赋值方式是错误的！
// model.fromGltfAsyncOptions.silhouetteSize = 4;

// 重要：如果设置了minimumPixelSize，不要使用scale属性缩放模型，
// 而要使用fromGltfAsyncOptions的scale属性
// model.scale = [100, 100, 100]; // 错误！
```

### 使用初始化函数

```javascript
// 使用字符串形式的初始化函数
model.initModelFuncStr = `
  function main(model, czmModelPrimitive) {
    // 设置模型颜色为红色
    model.color = Cesium.Color.RED;
    // 设置模型缩放
    model.scale = 2.0;
  }
`;

// 或者直接使用函数形式的初始化
model.initModelFunc = (model, czmModelPrimitive) => {
  model.color = Cesium.Color.RED;
  model.scale = 2.0;
};
```

### 控制模型动画

```javascript
let animations;
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 通过gltfCallback获取动画信息
model.fromGltfAsyncOptions = {
  gltfCallback: gltf => {
    animations = gltf.animations;
  }
};

// 等待模型加载完成后获取原生模型
const { nativeModel } = model;

// 添加动画（跟随Cesium系统时钟）
g_czmApps[0].viewer.clock.shouldAnimate = true; // 时间轴动起来
nativeModel.activeAnimations.add({
  index: animations.length - 1,  // 也可以直接指定 0/1
  loop: Cesium.ModelAnimationLoop.REPEAT,
  multiplier: 0.5,
});

// 如果不跟随Cesium系统时钟运动（Cesium时钟不运动时，动画也继续播放）
nativeModel.activeAnimations.animateWhilePaused = true;
nativeModel.activeAnimations.add({
  index: animations.length - 1,
  loop: Cesium.ModelAnimationLoop.REPEAT,
  multiplier: 0.5,
  animationTime: (duration) => Date.now() / 1000 / duration,
});
```

### 自定义着色器

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 设置无光照模式
model.fromGltfAsyncOptions = {
  customShader: new Cesium.CustomShader({
    mode: Cesium.CustomShaderMode.REPLACE_MATERIAL,
    lightingModel: Cesium.LightingModel.UNLIT
  })
};
```

### 视距范围控制

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 设置视距范围为100米到1000米
// 只有当相机与模型的距离在100-1000米范围内时，模型才可见
model.viewDistanceRange = [100, 1000];

// 清除视距范围限制
model.viewDistanceRange = null;
```

### 高度参考模式

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 绝对高度（默认）
model.heightReference = Cesium.HeightReference.NONE;
model.lbh = [116.39, 39.9, 100]; // 绝对高度100米

// 贴地模式
model.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND;
model.lbh = [116.39, 39.9, 0]; // 高度值会被忽略，自动贴地

// 贴3D对象（如3DTiles）
model.heightReference = Cesium.HeightReference.RELATIVE_TO_GROUND;
model.lbh = [116.39, 39.9, 10]; // 在3D对象表面基础上再抬高10米
```

### 交互式创建

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 开始交互式创建，用户点击地球表面确定模型位置
await model.create();

// 也可以监听创建状态
model.creatingChanged.disposableOn((creating) => {
  console.log('创建状态:', creating);
});
```

### 位置点标记

```javascript
const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);

// 显示模型位置点
model.showPoint = true;

// 隐藏模型位置点
model.showPoint = false;
```

---

**相关链接**：
- Cesium.Model API: https://cesium.com/learn/cesiumjs/ref-doc/Model.html
- Cesium.Model.fromGltfAsync: https://cesium.com/learn/cesiumjs/ref-doc/Model.html#.fromGltfAsync
- Cesium.ModelAnimation: https://cesium.com/learn/cesiumjs/ref-doc/ModelAnimation.html
- Cesium.CustomShader: https://cesium.com/learn/cesiumjs/ref-doc/CustomShader.html

**已知问题**（vtxf, 20260302）：
如果设置了fromGltfAsyncOptions的minimumPixelSize属性时，不要使用scale属性来缩放模型，而要使用fromGltfAsyncOptions的scale属性。否则模型缩放不会生效。
