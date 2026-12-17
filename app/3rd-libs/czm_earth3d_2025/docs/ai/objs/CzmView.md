# CzmView 类文档

## 概述

CzmView类用于在3D地球场景中创建和管理视角对象,支持视角存储、飞入、捕获和缩略图生成等功能。

## 主要功能

- **视角存储**: 保存相机位置(lbh)、姿态(hpr)、视距
- **飞入功能**: 从当前位置飞到保存的视角
- **视角捕获**: 从当前相机获取视角参数
- **缩略图生成**: 生成视角缩略图(Base64)
- **辅助器显示**: 可视化视角位置和方向(点+坐标轴)

## 属性

### show
- **类型**: `boolean`
- **默认值**: `false`
- **说明**: 控制辅助器(相机位置标记点和坐标轴)的显示状态

### lbh
- **类型**: `[number, number, number] | null`
- **默认值**: `null`
- **说明**: 视角位置 [经度, 纬度, 高度]
  - 经度、纬度单位:度
  - 高度单位:米

### hpr
- **类型**: `[number, number, number]`
- **默认值**: `[0, 0, 0]`
- **说明**: 视角姿态 [航向, 俯仰, 翻转],单位:度
  - 航向(heading): 0度为正北,顺时针为正
  - 俯仰(pitch): 0度为水平,负值为向下,正值为向上
  - 翻转(roll): 绕视线轴旋转

### viewDistance
- **类型**: `number`
- **默认值**: `0`
- **说明**: 视距,单位:米,相机到视角点的距离

### duration
- **类型**: `number`
- **默认值**: `1000`
- **说明**: 飞行时长,单位:毫秒

### thumbnail
- **类型**: `string`
- **默认值**: `""`
- **说明**: 缩略图(Base64字符串),调用captureThumbnail方法后生成

## 方法

### flyToView(duration?: number): void
飞入视角,控制相机飞行到该视角对象保存的位置和姿态。

**参数:**
- `duration` (可选): 飞行时间(毫秒),默认使用duration属性值

**示例:**
```javascript
// 使用默认飞行时间
view.flyToView();

// 指定飞行时间为2秒
view.flyToView(2000);
```

### captureFromCamera(flag?: number): void
从当前相机捕获视角信息并更新到该对象。

**参数:**
- `flag` (可选): 捕获标志,默认捕获位置和姿态
  - `CzmView.CaptureFlag.Position`: 仅捕获位置
  - `CzmView.CaptureFlag.Rotation`: 仅捕获姿态
  - `CzmView.CaptureFlag.ViewDistance`: 仅捕获视距
  - 可以使用位或运算组合多个标志

**示例:**
```javascript
// 捕获位置和姿态(默认)
view.captureFromCamera();

// 仅捕获位置
view.captureFromCamera(CzmView.CaptureFlag.Position);

// 捕获位置、姿态和视距
view.captureFromCamera(
    CzmView.CaptureFlag.Position |
    CzmView.CaptureFlag.Rotation |
    CzmView.CaptureFlag.ViewDistance
);
```

### async captureThumbnail(width?: number, height?: number): Promise<void>
截取当前场景并生成缩略图,保存到thumbnail属性。

**参数:**
- `width` (可选): 缩略图宽度,默认64像素
- `height` (可选): 缩略图高度,默认64像素

**示例:**
```javascript
// 生成64x64的缩略图
await view.captureThumbnail();

// 生成128x128的缩略图
await view.captureThumbnail(128, 128);

// 获取Base64格式的缩略图
const base64Image = view.thumbnail;
```

### getViewData(): CzmView.ViewDataType
获取包含位置、姿态和视距的完整视角数据对象。

**返回值:**
视角数据对象,包含:
- `lbh`: [number, number, number] - 位置
- `hpr`: [number, number, number] - 姿态
- `viewDistance`: number - 视距

**示例:**
```javascript
const viewData = view.getViewData();
console.log('位置:', viewData.lbh);
console.log('姿态:', viewData.hpr);
console.log('视距:', viewData.viewDistance);
```

### setViewData(viewData: CzmView.ViewDataType): void
从视角数据对象中设置位置、姿态和视距。

**参数:**
- `viewData`: 视角数据对象

**示例:**
```javascript
view.setViewData({
    lbh: [116.404, 39.915, 1000],
    hpr: [0, -45, 0],
    viewDistance: 5000
});
```

## 使用示例

### 基本使用
```javascript
// 创建视角对象
const { CzmView } = czm_earth3d_2025.czm_earth3d_core;
const view = g_czmApps[0].createObjFromClass(CzmView);

// 设置视角位置
view.lbh = [116.404, 39.915, 1000];  // 北京上空1000米
view.hpr = [0, -45, 0];              // 俯视45度
view.viewDistance = 5000;            // 视距5公里

// 显示辅助器
view.show = true;

// 飞入视角
view.flyToView(2000);  // 2秒飞入

// 从当前相机捕获视角
view.captureFromCamera();

// 生成缩略图
await view.captureThumbnail(128, 128);
```

### 完整示例
```javascript
// 创建视角对象
const { CzmView } = czm_earth3d_2025.czm_earth3d_core;
const view = g_czmApps[0].createObjFromClass(CzmView);

// 方法1:手动设置视角参数
view.lbh = [116.404, 39.915, 1000];
view.hpr = [0, -45, 0];
view.viewDistance = 5000;

// 方法2:从当前相机捕获视角
view.captureFromCamera(
    CzmView.CaptureFlag.Position |
    CzmView.CaptureFlag.Rotation |
    CzmView.CaptureFlag.ViewDistance
);

// 显示辅助器查看视角位置和方向
view.show = true;

// 飞入视角
view.flyToView(2000);

// 生成缩略图
await view.captureThumbnail(128, 128);
console.log('缩略图:', view.thumbnail);

// 获取视角数据
const viewData = view.getViewData();
console.log('视角数据:', viewData);
```

## 辅助器说明

当`show=true`时,会在场景中显示辅助器来可视化视角位置和方向:

1. **橙色点**: 标记视角位置(lbh)
2. **红色线**: X轴方向
3. **绿色线**: Y轴方向
4. **蓝色线**: Z轴方向

坐标轴长度默认为100米,可以根据需要调整。

## 注意事项

1. **角度转换**: HPR中的航向角在内部转换为Cesium坐标系时会自动减去90度
2. **坐标轴始终可见**: 坐标轴设置了`depthTest=false`,始终可见
3. **飞入条件**: 调用flyToView()时,如果lbh为null,会在控制台输出警告
4. **缩略图格式**: 缩略图为PNG格式的Base64编码,可以直接用于img标签

## 参考资源

- 示例代码: `pub/examples/czmview_example.html`
- 实现方案: `.vtxf/notes/2026/202603/20260325_CzmView图元对象实现方案/`
