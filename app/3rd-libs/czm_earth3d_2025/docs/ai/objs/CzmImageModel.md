# CzmImageModel

## 概述
CzmImageModel 是继承自 CzmEarth3DObj 的图像模型对象类，用于在 3D 地球场景中创建和管理图像模型对象。支持自定义位置、大小、旋转模式等属性，可用于在 3D 场景中显示 2D 图像。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制图像模型是否可见
- **事件**: showChanged

### uri
- **类型**: string
- **默认值**: '${CzmEarth3DAssets}/images/icons/1.png'
- **描述**: 图像资源 URI 地址
- **事件**: uriChanged

### czmTextureId
- **类型**: string
- **默认值**: ''
- **描述**: Cesium 纹理 ID
- **事件**: czmTextureIdChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 图像模型位置 [经度, 纬度, 高度]，单位：度、度、米
- **事件**: lbhChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型
- **事件**: heightReferenceChanged

### viewDistanceRange
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 可视距离范围 [最小距离, 最大距离]，单位为米
- **事件**: viewDistanceRangeChanged

### hpr
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 图像模型旋转 [偏航, 俯仰, 翻滚]，单位为度
- **事件**: hprChanged

### rotationMode
- **类型**: CzmImageModel.RotationMode
- **默认值**: 'WithProp'
- **描述**: 旋转模式
- **事件**: rotationModeChanged

### size
- **类型**: [number, number]
- **默认值**: [1, 1]
- **描述**: 图像在地球上的实际大小 [宽度, 高度]，单位为米
- **事件**: sizeChanged

### scale
- **类型**: number
- **默认值**: 1
- **描述**: 图像缩放比例，最终物理尺寸 = size × scale
- **事件**: scaleChanged

### maximumScale
- **类型**: number | null
- **默认值**: null
- **描述**: 图像最大缩放比例，限制动态缩放值的最大放大倍数
- **事件**: maximumScaleChanged

### minimumScale
- **类型**: number | null
- **默认值**: null
- **描述**: 图像最小缩放比例，限制动态缩放值的最小缩小倍数
- **事件**: minimumScaleChanged

### pixelSize
- **类型**: number | null
- **默认值**: 32
- **描述**: 图像像素大小，单位为像素/米。控制图像在屏幕上的显示大小
- **事件**: pixelSizeChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 图像颜色（RGBA 格式）
- **事件**: colorChanged

### originRatioAndOffset
- **类型**: [number, number, number, number]
- **默认值**: [0.5, 1.0, 0, 0]
- **描述**: 图像原点比例和偏移量 [左比例, 顶比例, 左偏移, 顶偏移]
- **事件**: originRatioAndOffsetChanged

### uvRectangle
- **类型**: [number, number, number, number]
- **默认值**: [0, 0, 1, 1]
- **描述**: UV 矩形区域 [左, 下, 右, 上]
- **事件**: uvRectangleChanged

### impl
- **类型**: CzmImageModelImpl
- **描述**: 图像模型的实现对象
- **事件**: 无

### presets
- **类型**: Object
- **描述**: 预设配置
- **事件**: 无

### creating
- **类型**: boolean
- **描述**: 是否正在创建
- **事件**: creatingChanged

## 类型定义

### RotationMode
```javascript
export namespace CzmImageModel {
  export type RotationMode = 'WithCameraOnlyZ' | 'WithCamera' | 'WithProp';
}
```

旋转模式说明：
- `WithCameraOnlyZ`: 仅跟随相机的 Z 轴旋转（航向角），始终朝向用户
- `WithCamera`: 完全跟随相机旋转，始终朝向屏幕
- `WithProp`: 完全按照属性设置进行旋转

## 方法

### flyTo(options?)
- **参数**:
  - options?: CzmEarth3DObj.FlyToOptionsType
    - viewDistance?: number - 视图距离，单位米
    - viewDistanceRatio?: number - 视图距离比例，默认为 1
    - duration?: number - 飞行时间，单位秒，默认为 1
- **返回值**: Promise<void>
- **描述**: 控制相机飞行到图像模型的位置
- **示例**:
  ```javascript
  await imageModel.flyTo();

  await imageModel.flyTo({
    viewDistanceRatio: 1.5,
    duration: 2000
  });

  await imageModel.flyTo({
    viewDistance: 1000
  });
  ```

### create(channel?, parentContext?)
- **参数**:
  - channel?: string - 创建通道标识符
  - parentContext?: WorkRunningContext<any> - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式图像模型创建流程，用户点击地图确定位置
- **示例**:
  ```javascript
  const { CzmImageModel } = czm_earth3d_2025.czm_earth3d_core;
  const imageModel = g_czmApps[0].createObjFromClass(CzmImageModel);
  try {
    await imageModel.create();
    console.log('图像模型创建成功');
  } catch (error) {
    console.log('用户取消了创建');
  }
  ```

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 多种旋转模式：支持三种旋转模式控制图像朝向
- 视距范围控制：支持 viewDistanceRange 属性
- 屏幕大小控制：支持 pixelSize、maximumScale、minimumScale 属性控制图像在不同距离下的显示效果

## 使用示例

### 基本使用
```javascript
// 创建图像模型对象
const { CzmImageModel } = czm_earth3d_2025.czm_earth3d_core;
const imageModel = g_czmApps[0].createObjFromClass(CzmImageModel);

// 设置图像属性
imageModel.uri = 'path/to/image.png';
imageModel.lbh = [116.404, 39.915, 100]; // 北京，高度100米
imageModel.size = [100, 50]; // 宽度100像素，高度50像素
imageModel.rotationMode = 'WithCameraOnlyZ'; // 仅航向旋转
```

### 场景1：模型替代展示
```javascript
// 当缺少三维模型时，使用图像模型替代
const { CzmImageModel } = czm_earth3d_2025.czm_earth3d_core;
const shipImageModel = g_czmApps[0].createObjFromClass(CzmImageModel);
shipImageModel.uri = 'path/to/ship-image.png';
shipImageModel.lbh = [120.5, 25.0, 0]; // 台湾海域位置
shipImageModel.size = [50, 20];
shipImageModel.rotationMode = 'WithProp';
shipImageModel.hpr = [90, 0, 0]; // 设置船头朝向
```

### 场景2：三维标签模拟
```javascript
// 替代二维图像标签，模拟三维标签效果
const { CzmImageModel } = czm_earth3d_2025.czm_earth3d_core;
const labelImageModel = g_czmApps[0].createObjFromClass(CzmImageModel);
labelImageModel.uri = 'path/to/label-icon.png';
labelImageModel.lbh = [116.404, 39.915, 200];
labelImageModel.size = [10, 10];
labelImageModel.rotationMode = 'WithCamera'; // 始终朝向屏幕
```

### 场景3：方向性物体模拟
```javascript
// 模拟树木等需要始终面向用户的物体
const { CzmImageModel } = czm_earth3d_2025.czm_earth3d_core;
const treeImageModel = g_czmApps[0].createObjFromClass(CzmImageModel);
treeImageModel.uri = 'path/to/tree.png';
treeImageModel.lbh = [116.404, 39.915, 0];
treeImageModel.size = [5, 10];
treeImageModel.rotationMode = 'WithCameraOnlyZ'; // 绕Z轴始终面向用户
```

### 控制屏幕显示大小
```javascript
// 设置像素大小，控制图像在屏幕上的显示
imageModel.pixelSize = 50; // 每米显示50像素

// 限制缩放范围
imageModel.maximumScale = 2; // 最大放大到2倍
imageModel.minimumScale = 0.5; // 最小缩小到0.5倍
```

### 设置视距范围
```javascript
// 只在 100 米到 5000 米距离内可见
imageModel.viewDistanceRange = [100, 5000];
```

### 自定义颜色和透明度
```javascript
// 设置图像颜色和透明度
imageModel.color = [1, 0, 0, 0.8]; // 红色，80%不透明度
```
