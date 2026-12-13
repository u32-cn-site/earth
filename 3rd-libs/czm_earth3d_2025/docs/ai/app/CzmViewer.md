# CzmViewer

> **层次定位**：Cesium.Viewer 封装层，获取路径 `app.czmEarth3DApp.czmViewer`。
> 其 `.camera` 与 `CzmEarth3DApp.camera` 同一实例；原生 Cesium 在 `.viewer`。完整层次图见 [README.md](README.md)。

## 概述
CzmViewer 是 Cesium.Viewer 的封装类，提供更高级的功能和简化的接口。管理 Cesium 查看器的生命周期，并提供坐标转换、相机控制等功能。

继承自 `Destroyable` 类。

## 属性

### czmEarth3DApp
- **类型**: CzmEarth3DApp
- **描述**: 3D 地球应用实例

### container
- **类型**: HTMLDivElement
- **描述**: Cesium 容器，用于渲染 Cesium 场景的 DOM 容器

### viewer
- **类型**: Cesium.Viewer
- **描述**: 原始 Cesium 查看器实例，可直接使用 Cesium API 进行操作

### camera
- **类型**: CzmEarth3DCamera
- **描述**: 相机管理器，提供相机控制和视角切换功能（与 `CzmEarth3DApp.camera` 同一实例；详见 [CzmEarth3DCamera.md](CzmEarth3DCamera.md)）

### czmPointOccludedByEarth
- **类型**: CzmPointOccludedByEarth
- **描述**: 地球遮挡点检测器（内部使用）

### terrainHeightsReady
- **类型**: boolean
- **描述**: 地形高度是否已准备就绪
- **事件**: terrainHeightsReadyChanged

### terrainHeightsReadyPromise
- **类型**: Promise<void>
- **描述**: 地形高度准备就绪的 Promise

## 方法

### geoPointToContainerPoint(geoPoint)
- **参数**:
  - geoPoint: [number, number, number] - 地理坐标，格式为 [经度, 纬度, 高度]
- **返回值**: [number, number] | null - 容器坐标，格式为 [x, y]，转换失败返回 null
- **描述**: 将地理坐标转换为屏幕容器坐标（像素坐标）
- **示例**:
  ```typescript
  // 将北京天安门的地理坐标转换为屏幕坐标
  const screenPos = viewer.geoPointToContainerPoint([116.3974, 39.9093, 0]);
  if (screenPos) {
    console.log(`屏幕坐标: x=${screenPos[0]}, y=${screenPos[1]}`);
  }
  ```

### containerPointToGeoPoint(containerPoint, height?)
- **参数**:
  - containerPoint: [number, number] - 容器坐标，格式为 [x, y]
  - height: number (可选，默认 0) - 高度值
- **返回值**: [number, number, number] | null - 地理坐标，格式为 [经度, 纬度, 高度]，转换失败返回 null
- **描述**: 将屏幕容器坐标（像素坐标）转换为地理坐标
- **示例**:
  ```typescript
  // 将屏幕坐标转换为地理坐标
  const geoPos = viewer.containerPointToGeoPoint([500, 300], 100);
  if (geoPos) {
    console.log(`地理坐标: 经度=${geoPos[0]}, 纬度=${geoPos[1]}, 高度=${geoPos[2]}`);
  }
  ```

### clampToHeightMostDetailed(lbhs)
- **参数**:
  - lbhs: vmath.N3[] - 地理坐标数组，格式为 [[经度, 纬度, 高度], ...]
- **返回值**: Promise<vmath.N3[]> - 紧贴地面的坐标数组，失败的坐标高度为 NaN
- **描述**: 将坐标点贴附到地形的精确高度（异步）
- **示例**:
  ```typescript
  const points = [[116.39, 39.9, 0], [116.40, 39.9, 0]];
  const clampedPoints = await viewer.clampToHeightMostDetailed(points);
  ```

### clampToHeight(lbh)
- **参数**:
  - lbh: vmath.N3 - 地理坐标，格式为 [经度, 纬度, 高度]
- **返回值**: vmath.N3 - 紧贴地面的坐标，失败则高度为 NaN
- **描述**: 将坐标点贴附到地形的精确高度（同步）
- **示例**:
  ```typescript
  const point = [116.39, 39.9, 0];
  const clampedPoint = viewer.clampToHeight(point);
  ```

## 使用示例

### 获取实例
```typescript
const viewer = g_czmApps[0].czmViewer;
```

### 坐标转换
```typescript
// 地理坐标转屏幕坐标
const screenPos = viewer.geoPointToContainerPoint([116.39, 39.9, 100]);

// 屏幕坐标转地理坐标
const geoPos = viewer.containerPointToGeoPoint([500, 300], 0);
```

### 地形贴附
```typescript
// 将多个点贴附到地形（异步）
const points = [[116.39, 39.9, 0], [116.40, 39.9, 0]];
const clampedPoints = await viewer.clampToHeightMostDetailed(points);

// 将单个点贴附到地形（同步）
const clampedPoint = viewer.clampToHeight([116.39, 39.9, 0]);
```

### 等待地形准备就绪
```typescript
if (viewer.terrainHeightsReady) {
  console.log('地形已准备就绪');
}
await viewer.terrainHeightsReadyPromise;
```
