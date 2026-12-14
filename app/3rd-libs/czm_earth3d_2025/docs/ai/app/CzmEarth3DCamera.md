# CzmEarth3DCamera

> **层次定位**：相机管理器，获取路径 `app.czmEarth3DApp.camera`（= `app.czmEarth3DApp.czmViewer.camera`，同一实例）。
> 注意不在 U32EarthApp（桥接的 app）上直接暴露。完整层次图见 [README.md](README.md)。

## 概述
CzmEarth3DCamera 是相机管理器，提供相机控制和视角切换功能，包括飞行到指定目标点、调整姿态、缩放等操作。

继承自 `Destroyable` 类。

## 属性

### cameraInfo
- **类型**: object | null
- **描述**: 当前相机信息，包含位置和旋转
  - lbh: [number, number, number] - 相机位置 [经度, 纬度, 高度]
  - hpr: [number, number, number] - 相机旋转 [heading, pitch, roll]
  - position: [number, number, number] - (已弃用) 相机位置
  - rotation: [number, number, number] - (已弃用) 相机旋转
- **事件**: cameraInfoChanged

### disabledInputStack
- **类型**: number
- **描述**: 禁用输入栈的深度，当为 0 时才正常使用相机控制
- **事件**: disabledInputStackChanged

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式标志
- **事件**: debugChanged

## 方法

### getCameraInfo()
- **参数**: 无
- **返回值**: object | null - 相机信息对象
- **描述**: 获取当前相机信息，包含位置和旋转
- **示例**:
  ```typescript
  const cameraInfo = camera.getCameraInfo();
  if (cameraInfo) {
    console.log('相机位置:', cameraInfo.lbh);
    console.log('相机旋转:', cameraInfo.hpr);
  }
  ```

### flyTo(options)

飞行到指定位置并调整相机姿态。

**核心概念：**
- **lbh**: 相机**朝向的目标点** [经度, 纬度, 高度]，单位度/米
- **hpr**: 相机姿态角 [heading, pitch, roll]，单位度
  - heading: 航向角，0=北，90=东，180=南，270=西
  - pitch: 俯仰角，0=水平，正值=抬头（看天空），负值=低头（看地面）
  - roll: 翻转角，0=水平
- **viewDistance**: 视距，相机到lbh的距离（米），默认0表示相机直接位于lbh
- **相机位置计算**: 相机最终位置 = lbh沿**hpr反方向**偏移viewDistance距离

**参数：**
| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| options.lbh | vmath.N3 | - | 相机朝向的目标点 [经度, 纬度, 高度] |
| options.hpr | vmath.N3 | 当前姿态 | 相机姿态角 [heading, pitch, roll]（度） |
| options.viewDistance | number | 0 | 视距，相机到lbh的距离（米） |
| options.viewDistanceRatio | number | 1 | 视距倍率，最终视距 = viewDistance * viewDistanceRatio |
| options.duration | number | - | 飞行动画时长（毫秒） |

**返回值:** Promise - 飞行完成后resolve。可调用`.vtxfCancel()`中途取消飞行。参数无效时返回null。

**示例：**
```typescript
// 相机直接位于lbh（viewDistance=0）
await camera.flyTo({ lbh: [116.39, 39.9, 0] })

// 相机在lbh南边（因为朝北看），距离1000米，低40度俯视lbh
await camera.flyTo({ 
  lbh: [116.39, 39.9, 0],           // 目标点（地面）
  viewDistance: 1000,                // 相机距离目标点1000米
  hpr: [0, -40, 0]                   // 朝北偏下40度 → 相机在lbh南边更高处
})

// 相机在lbh西边（因为朝东看），距离800米，低60度俯视
await camera.flyTo({ 
  lbh: [116.39, 39.9, 500], 
  viewDistance: 800,
  hpr: [90, -60, 0],                 // 朝东偏下60度 → 相机在lbh西边
  duration: 5000
})

// 不指定hpr时，使用相机当前的姿态
await camera.flyTo({ lbh: [116.39, 39.9, 1000], viewDistance: 500 })

// 取消飞行
const p = camera.flyTo({ lbh: [116.39, 39.9, 1000] })
p.vtxfCancel()
```

### pointFlyTo(lbh, options?)

飞行到指定目标点，与flyTo不同之处在于viewDistance未指定时自动计算相机到lbh的距离。

**参数：**
| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| lbh | vmath.N3 | - | 相机朝向的目标点 [经度, 纬度, 高度] |
| options.hpr | vmath.N3 | 当前姿态 | 相机姿态角 [heading, pitch, roll]（度） |
| options.viewDistance | number | 自动计算 | 视距，相机到lbh的距离（米） |
| options.viewDistanceRatio | number | 1 | 视距倍率 |
| options.duration | number | - | 飞行动画时长（毫秒） |

**返回值:** Promise | null

**示例：**
```typescript
// 自动计算视距
await camera.pointFlyTo([116.39, 39.9, 0]);

// 指定视距
await camera.pointFlyTo([116.39, 39.9, 0], {
  viewDistance: 1000,
  hpr: [0, -30, 0]
});
```

### flyToBound(rectangle, options?)

飞行到指定矩形范围，将矩形中心作为lbh目标点，相机从中心上方俯视整个范围。

**参数：**
| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| rectangle | vmath.N4 | - | 矩形范围 [minLon, minLat, maxLon, maxLat] |
| options.minHeight | number | 0 | 最小高度（米） |
| options.maxHeight | number | 0 | 最大高度（米） |
| options.hpr | vmath.N3 | 默认俯视 | 相机姿态角 [heading, pitch, roll]（度） |
| options.viewDistance | number | 自动计算 | 视距，相机到中心点的距离（米） |
| options.viewDistanceRatio | number | 1 | 视距倍率 |
| options.duration | number | - | 飞行动画时长（毫秒） |

**返回值:** Promise | null

**示例：**
```typescript
// 飞行到矩形范围
await camera.flyToBound([116.38, 39.9, 116.4, 39.91]);

// 带高度的矩形范围
await camera.flyToBound([116.38, 39.9, 116.4, 39.91], {
  minHeight: 100,
  maxHeight: 500,
  viewDistanceRatio: 2
});
```

### getResolution()
- **参数**: 无
- **返回值**: Promise<number | null> - 分辨率值（米/像素）
- **描述**: 获取当前相机视角下屏幕中心点的分辨率
- **示例**:
  ```typescript
  const resolution = await camera.getResolution();
  if (resolution) {
    console.log(`当前分辨率: ${resolution} 米/像素`);
  }
  ```

### getZoom()
- **参数**: 无
- **返回值**: Promise<number | null> - 缩放级别
- **描述**: 获取当前相机视角下的缩放级别（与 Mapbox 一致）
- **示例**:
  ```typescript
  const zoom = await camera.getZoom();
  if (zoom) {
    console.log(`当前缩放级别: ${zoom}`);
  }
  ```

### getRealScale()
- **参数**: 无
- **返回值**: Promise<number | null> - 真实比例尺值
- **描述**: 获取当前相机视角下的真实比例尺
- **示例**:
  ```typescript
  const realScale = await camera.getRealScale();
  if (realScale) {
    console.log(`真实比例尺: 1 : ${realScale}`);
  }
  ```

### computeCameraTargetAndViewDistance()
- **参数**: 无
- **返回值**: Promise<object | null> - 包含目标位置和视距的对象
- **描述**: 计算相机目标点和视距
- **示例**:
  ```typescript
  const result = await camera.computeCameraTargetAndViewDistance();
  if (result) {
    console.log('目标位置:', result.targetLbh);
    console.log('视距:', result.viewDistance);
  }
  ```

### orienTheMap(heading?)
- **参数**:
  - heading: number (可选，默认 0) - 航向角（度）
- **返回值**: Promise | null - 返回 Promise 对象
- **描述**: 调整地图方向
- **示例**:
  ```typescript
  // 将地图方向调整为北
  await camera.orienTheMap(0);

  // 将地图方向调整为东
  await camera.orienTheMap(90);
  ```

### zoomIn(ratio?)
- **参数**:
  - ratio: number (可选，默认 0.5) - 缩放比例
- **返回值**: Promise | null - 返回 Promise 对象
- **描述**: 放大视图
- **示例**:
  ```typescript
  // 放大到当前视距的 50%
  await camera.zoomIn(0.5);

  // 放大到当前视距的 30%
  await camera.zoomIn(0.3);
  ```

### capture(width?, height?, format?)
- **参数**:
  - width: number (可选，默认 128) - 图像宽度
  - height: number (可选，默认 128) - 图像高度
  - format: 'image/jpeg' | 'image/png' (可选，默认 'image/jpeg') - 图像格式
- **返回值**: Promise<string | null> - Base64 编码的图像
- **描述**: 捕获当前场景截图
- **示例**:
  ```typescript
  // 捕获默认尺寸的 JPEG 截图
  const base64 = await camera.capture();

  // 捕获自定义尺寸的 PNG 截图
  const pngBase64 = await camera.capture(800, 600, 'image/png');
  ```

### captureAndDownload(width?, height?, format?)
- **参数**:
  - width: number (可选，默认 128) - 图像宽度
  - height: number (可选，默认 128) - 图像高度
  - format: 'image/jpeg' | 'image/png' (可选，默认 'image/jpeg') - 图像格式
- **返回值**: Promise<string | null> - Base64 编码的图像
- **描述**: 捕获当前场景截图并下载到本地
- **示例**:
  ```typescript
  // 捕获并下载截图
  await camera.captureAndDownload(1920, 1080, 'image/png');
  ```

### incrementDisabledInputStack()
- **参数**: 无
- **返回值**: void
- **描述**: 增加禁用输入栈的深度，当深度为 0 时才允许相机控制
- **示例**:
  ```typescript
  // 禁用相机控制
  camera.incrementDisabledInputStack();
  ```

### decrementDisabledInputStack()
- **参数**: 无
- **返回值**: void
- **描述**: 减少禁用输入栈的深度
- **示例**:
  ```typescript
  // 启用相机控制
  camera.decrementDisabledInputStack();
  ```

## 特殊功能

### 禁用/启用相机控制
通过 `disabledInputStack` 可以禁用或启用相机控制：
```typescript
// 禁用相机控制（多层嵌套时每层都增加）
camera.incrementDisabledInputStack();

// 启用相机控制（每层都减少）
camera.decrementDisabledInputStack();
```

## 使用示例

### 基本飞行操作
```typescript
// 飞到指定位置
await camera.flyTo({
  lbh: [116.39, 39.9, 1000],
  hpr: [0, -45, 0],
  duration: 3000
});

// 飞到矩形范围
await camera.flyToBound([116.38, 39.9, 116.4, 39.91]);
```

### 获取相机信息
```typescript
// 获取相机位置和旋转
const cameraInfo = camera.getCameraInfo();
console.log('位置:', cameraInfo.lbh);
console.log('旋转:', cameraInfo.hpr);
```

### 获取地图状态
```typescript
// 获取分辨率
const resolution = await camera.getResolution();

// 获取缩放级别
const zoom = await camera.getZoom();

// 获取真实比例尺
const realScale = await camera.getRealScale();
```

### 缩放和调整方向
```typescript
// 放大
await camera.zoomIn(0.5);

// 调整方向为北
await camera.orienTheMap(0);
```

### 截图功能
```typescript
// 捕获截图
const base64 = await camera.capture(1920, 1080, 'image/png');

// 捕获并下载截图
await camera.captureAndDownload(1920, 1080, 'image/png');
```

### 禁用相机控制
```typescript
// 在某些操作（如创建对象）时禁用相机控制
camera.incrementDisabledInputStack();
// ... 执行操作 ...
camera.decrementDisabledInputStack();
```

## 缩放级别说明

缩放级别与 Mapbox 官方保持一致：
- 缩放级别 0：分辨率约 78271.52 米/像素
- 缩放级别 5：分辨率约 2445.98 米/像素
- 缩放级别 10：分辨率约 76.44 米/像素
- 缩放级别 15：分辨率约 2.39 米/像素
- 缩放级别 19：分辨率约 0.15 米/像素

不同缩放级别适用场景：
- 缩放级别 0-5：全球或大洲级别
- 缩放级别 6-10：国家或省份级别
- 缩放级别 11-14：城市或区域级别
- 缩放级别 15-17：街道或建筑物级别
- 缩放级别 18-19：详细地面细节

## 注意事项

1. **lbh参数的两种含义**：
   - `flyTo/pointFlyTo/flyToBound` 的lbh参数：相机**朝向的目标点**
   - `cameraInfo.lbh`：相机**当前的实际位置**
2. **弃用参数**：`position` 和 `rotation` 参数已弃用，请使用 `lbh` 和 `hpr` 代替
3. **翻转角**：一般情况下保持 0，非特殊情况不要设置
4. **视距计算**：`pointFlyTo` 在未指定 `viewDistance` 时会自动计算相机当前位置到lbh目标点的距离
5. **异步方法**：飞行、截图等方法都是异步的，可以使用 `await` 等待完成
6. **相机控制**：使用 `disabledInputStack` 可以完全禁用相机控制，适用于需要精确控制的场景
