# CzmLabel

## 概述
CzmLabel 是继承自 CzmEarth3DObj 的标签对象类，用于在 3D 地球场景中创建和管理标签对象。支持自定义样式、位置、文本等属性，可用于显示文本标注、位置标记、信息提示等。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制标签是否可见
- **事件**: showChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 标签的位置 [经度, 纬度, 高度]，单位：度、度、米
- **事件**: lbhChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型
- **事件**: heightReferenceChanged

### text
- **类型**: string
- **默认值**: "Label"
- **描述**: 标签文本内容
- **事件**: textChanged

### font
- **类型**: string
- **默认值**: "16px sans-serif"
- **描述**: 标签字体样式
- **事件**: fontChanged

### fillColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 标签文本颜色（RGBA 格式）
- **事件**: fillColorChanged

### outlineColor
- **类型**: [number, number, number, number]
- **默认值**: [0, 0, 0, 1]
- **描述**: 标签边框的颜色（RGBA 格式）
- **事件**: outlineColorChanged

### outlineWidth
- **类型**: number
- **默认值**: 0
- **描述**: 标签边框的宽度
- **事件**: outlineWidthChanged

### horizontalOrigin
- **类型**: number
- **默认值**: 1 (CENTER)
- **描述**: 水平原点
- **事件**: horizontalOriginChanged

### verticalOrigin
- **类型**: number
- **默认值**: 1 (CENTER)
- **描述**: 垂直原点
- **事件**: verticalOriginChanged

### pixelOffset
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 像素偏移量 [x, y]
- **事件**: pixelOffsetChanged

### scale
- **类型**: number
- **默认值**: 1.0
- **描述**: 标签缩放比例
- **事件**: scaleChanged

### rotation
- **类型**: number
- **默认值**: 0
- **描述**: 标签旋转角度（度）
- **事件**: rotationChanged

### scaleByDistance
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 根据相机距离缩放标签的大小 [nearDistance, nearScale, farDistance, farScale]
- **事件**: scaleByDistanceChanged

### translucencyByDistance
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 根据相机距离调整标签的透明度 [nearDistance, nearAlpha, farDistance, farAlpha]
- **事件**: translucencyByDistanceChanged

### distanceDisplayCondition
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 控制标签在特定距离范围内的可见性 [nearDistance, farDistance]
- **事件**: distanceDisplayConditionChanged

### disableDepthTestDistance
- **类型**: number
- **默认值**: 0
- **描述**: 禁用深度测试的距离
- **事件**: disableDepthTestDistanceChanged

### splitDirection
- **类型**: Cesium.SplitDirection
- **默认值**: Cesium.SplitDirection.NONE
- **描述**: 分屏方向
- **事件**: splitDirectionChanged

### backgroundColor
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 背景颜色（RGBA 格式）
- **事件**: backgroundColorChanged

### showBackground
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示背景
- **事件**: showBackgroundChanged

### style
- **类型**: Cesium.LabelStyle
- **默认值**: Cesium.LabelStyle.FILL
- **描述**: 标签样式
- **事件**: styleChanged

### backgroundPadding
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 背景内边距 [x, y]
- **事件**: backgroundPaddingChanged

### eyeOffset
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 眼睛偏移量 [x, y, z]
- **事件**: eyeOffsetChanged

### pixelOffsetScaleByDistance
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 根据相机距离缩放像素偏移 [near, nearValue, far, farValue]
- **事件**: pixelOffsetScaleByDistanceChanged

### impl
- **类型**: CzmLabelImpl
- **描述**: 标签实现对象
- **事件**: 无

### labels
- **类型**: 标签图元对象
- **描述**: 获取标签图元对象
- **事件**: 无

### creating
- **类型**: boolean
- **描述**: 是否正在创建
- **事件**: creatingChanged

## 方法

### flyTo(options?)
- **参数**:
  - options?: CzmEarth3DObj.FlyToOptionsType
    - viewDistanceRatio?: number - 视距比例，默认为 1
    - duration?: number - 飞行持续时间（毫秒），默认为 500
    - viewDistance?: number - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 控制相机飞行到标签的最佳观察位置
- **示例**:
  ```javascript
  await label.flyTo();

  await label.flyTo({
    viewDistanceRatio: 1.5,
    duration: 1000
  });

  await label.flyTo({
    viewDistance: 1000
  });
  ```

### create(channel?, parentContext?)
- **参数**:
  - channel?: string - 创建通道标识符
  - parentContext?: WorkRunningContext<any> - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式标签创建流程，用户点击地球表面确定位置
- **示例**:
  ```javascript
  const { CzmLabel } = czm_earth3d_2025.czm_earth3d_core;
  const label = g_czmApps[0].createObjFromClass(CzmLabel);
  await label.create();
  console.log('标签创建成功，位置：', label.lbh);

  await label.create('main_channel');
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击地图确定位置
- 相机飞行：支持 flyTo() 方法
- 距离控制：支持 scaleByDistance、translucencyByDistance、distanceDisplayCondition 等距离相关属性
- 深度测试：支持 disableDepthTestDistance 属性控制标签遮挡关系
- 背景样式：支持 backgroundColor、showBackground、backgroundPadding 等背景样式属性

## 使用示例

### 基本使用
```javascript
// 创建标签对象
const { CzmLabel } = czm_earth3d_2025.czm_earth3d_core;
const label = g_czmApps[0].createObjFromClass(CzmLabel);

// 设置标签位置
label.lbh = [116.404, 39.915, 0]; // 北京

// 设置标签内容和样式
label.text = "北京";
label.font = "20px Arial";
label.fillColor = [1, 0, 0, 1]; // 红色文本
label.outlineColor = [0, 0, 0, 1]; // 黑色边框
label.outlineWidth = 2;
```

### 交互式创建
```javascript
const { CzmLabel } = czm_earth3d_2025.czm_earth3d_core;
const label = g_czmApps[0].createObjFromClass(CzmLabel);
await label.create();
console.log('标签创建成功！位置：', label.lbh);
```

### 飞行到标签
```javascript
// 使用默认选项飞行到标签
await label.flyTo();

// 自定义飞行选项
await label.flyTo({
  viewDistanceRatio: 1.5,
  duration: 1000
});
```

### 距离控制
```javascript
// 根据相机距离缩放标签大小
// 在150米内标签放大2倍，在15000000米外标签缩小到0.5倍
label.scaleByDistance = [150.0, 2.0, 15000000.0, 0.5];

// 根据相机距离调整透明度
// 在150米内完全不透明，在15000000米外几乎透明
label.translucencyByDistance = [150.0, 1.0, 15000000.0, 0.2];

// 只在特定距离范围内可见
// 只在距离250.5米到无穷远之间可见
label.distanceDisplayCondition = [250.5, Number.MAX_VALUE];

// 只在距离100米到1000米之间可见
label.distanceDisplayCondition = [100.0, 1000.0];
```

### 确保标签始终可见
```javascript
// 禁用深度测试，标签始终显示在最前面
label.disableDepthTestDistance = Number.POSITIVE_INFINITY;
```

### 背景样式
```javascript
// 设置背景颜色
label.backgroundColor = [0, 0, 1, 0.5]; // 蓝色半透明背景
label.showBackground = true;

// 设置背景内边距
label.backgroundPadding = [10, 10];
```

### 像素偏移和缩放
```javascript
// 设置像素偏移
label.pixelOffset = [10, 10];

// 设置缩放比例
label.scale = 2.0;

// 设置旋转角度
label.rotation = 45;
```

### 完整示例
```javascript
// 创建标签
const { CzmLabel } = czm_earth3d_2025.czm_earth3d_core;
const label = g_czmApps[0].createObjFromClass(CzmLabel);

// 设置位置
label.lbh = [116.404, 39.915, 0];

// 设置样式
label.text = "北京";
label.font = "24px Microsoft YaHei";
label.fillColor = [1, 0, 0, 1];
label.outlineColor = [0, 0, 0, 1];
label.outlineWidth = 2;

// 设置背景
label.backgroundColor = [0.8, 0.8, 0.8, 0.8];
label.showBackground = true;
label.backgroundPadding = [8, 5];

// 设置距离控制
label.scaleByDistance = [100.0, 1.5, 10000000.0, 0.5];

// 飞行到标签
await label.flyTo({
  viewDistanceRatio: 1.2,
  duration: 1500
});
```
