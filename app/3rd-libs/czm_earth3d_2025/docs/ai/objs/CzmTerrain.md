# CzmTerrain

## 概述
CzmTerrain 是3D地球场景中的地形对象，用于在3D地球表面创建和管理真实的地形高程数据，如山脉、峡谷、平原等。支持自定义地形源和层级顺序控制。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制地形是否可见
- **事件**: showChanged

### source
- **类型**: CzmTerrain.ProviderJsonType | null
- **默认值**: null
- **描述**: 地形源配置，支持多种地形提供者类型
- **事件**: sourceChanged

### provider
- **类型**: Cesium.TerrainProvider | null
- **默认值**: null
- **描述**: 地形提供者实例（内部使用）
- **事件**: providerChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 地形层级顺序，注意地形的zIndex不同于影像，因为地形只能加载一个，会取已加载的CzmTerrain中zIndex最大的加载，其他均不会加载！
- **事件**: zIndexChanged

## 类型定义

```javascript
export namespace CzmTerrain {
    export type ProviderJsonType = CzmTerrainProviderJsonType
}
```

## 预设

### none
- **名称**: 平球无地形
- **描述**: 无地形的平球模型
- **配置**: EllipsoidTerrainProvider

### taiwan
- **名称**: 台湾地形
- **描述**: 台湾地区地形数据
- **配置**: CesiumTerrainProvider + 本地台湾地形资源

### default
- **名称**: 默认地形
- **描述**: 默认地形配置（从本地存储或使用台湾地形）

### cesium_ion
- **名称**: Cesium官方地形
- **描述**: Cesium官方提供的全球地形服务
- **配置**: CesiumTerrainProvider + ion://1（需要API密钥）

### arcgis_elevation
- **名称**: ArcGIS高程地形
- **描述**: ArcGIS提供的全球高程数据服务
- **配置**: ArcGISTiledElevationTerrainProvider

## 静态方法

### setDefaultTerrainInLocalStorage(terrain)
- **参数**:
  - terrain: CzmEarth3DObj.PresetType - 地形预设配置
- **描述**: 将默认地形设置保存到本地存储

### getManager(app)
- **参数**:
  - app: CzmEarth3DApp - 地球应用实例
- **返回值**: TerrainsManager
- **描述**: 获取或创建地形管理器实例

## 实例属性

### manager
- **类型**: TerrainsManager
- **描述**: 获取当前应用实例的地形管理器，用于管理所有地形

## 使用示例

```javascript
// 创建地形对象
const { CzmTerrain } = czm_earth3d_2025.czm_earth3d_core;
const terrain = g_czmApps[0].createObjFromClass(CzmTerrain);

// 使用预设设置地形
const preset = czm_earth3d_2025.czm_earth3d_core.CzmTerrain.presets.cesium_ion;
terrain.source = preset.obj.source;

// 或手动设置地形源
terrain.source = {
    type: 'CesiumTerrainProvider',
    url: 'ion://1', // 获取http方式的地形url也是可以的，ion用来加载官方地形
    requestVertexNormals: true,
    requestWaterMask: true // 开启水面效果
};

// 设置层级顺序
terrain.zIndex = 1;

// 控制显示
terrain.show = true;

// 设置默认地形到本地存储
czm_earth3d_2025.czm_earth3d_core.CzmTerrain.setDefaultTerrainInLocalStorage(czm_earth3d_2025.czm_earth3d_core.CzmTerrain.presets.cesium_ion);

// 获取地形管理器
const manager = terrain.manager;
```
