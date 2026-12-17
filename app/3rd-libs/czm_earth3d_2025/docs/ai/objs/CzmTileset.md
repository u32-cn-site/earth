# CzmTileset

## 概述
CzmTileset 是3D地球场景中的3D瓦片对象，用于在3D地球表面创建和管理3DTiles大规模3D模型数据，如建筑群、城市模型、地形细节等。支持自定义瓦片数据源和显示控制。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制瓦片是否可见
- **事件**: showChanged

### url
- **类型**: string | null
- **默认值**: null
- **描述**: 瓦片数据源的URL地址，指向tileset.json文件
- **事件**: urlChanged

## 实例方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number - 视距比例
    - duration: number - 飞行时长(毫秒)
    - viewDistance: number - 固定视距
- **返回值**: CzmFlyToPromiseType | null
- **描述**: 将相机飞行到瓦片的最佳观察位置

## 实例属性

### impl
- **类型**: CzmTilesetImpl
- **描述**: 瓦片实现对象，包含底层Cesium Cesium3DTileset实例

## 拾取

- **粒度**：整个 tileset 算一个对象。命中其任一瓦片（含 3D Tiles 的 feature）都只上报当前 `CzmTileset`，`pickedEvent` 的 `attachedInfo` 不带瓦片信息。
- **事件**：`pickedEvent`（继承自 `CzmEarth3DObj`）。拿到 `CzmEarth3DPickedObj` 后通过 `.lobj` 取回本对象。
- **开关**：`allowPicking` / 最终态 `finalAllowPicking`。3D Tiles 没有可直接关闭的原生 picking 开关，该开关在拾取桥接层（`CzmTilesetPick`）里兜住。
- **接入位置**：`app.pickingManager.czmPickingManager.pick()` / `drillPick()`，结果中的 `earth3dObjs` 会包含本对象；`pickPosition()` 取坐标不受影响。

## 特殊功能
- 相机飞行：支持 flyTo() 方法，可自动导航到瓦片位置

## 使用示例

```javascript
// 创建瓦片对象
const { CzmTileset } = czm_earth3d_2025.czm_earth3d_core;
const tileset = g_czmApps[0].createObjFromClass(CzmTileset);

// 设置瓦片数据源
tileset.url = 'https://example.com/tileset.json';

// 控制显示
tileset.show = true;

// 隐藏瓦片
tileset.show = false;

// 飞行到瓦片位置（默认选项）
await tileset.flyTo();

// 飞行到瓦片位置（自定义选项）
await tileset.flyTo({
    viewDistanceRatio: 2.0,
    duration: 1000
});

// 飞行到瓦片位置（固定视距）
await tileset.flyTo({
    viewDistance: 5000,
    duration: 2000
});
```
