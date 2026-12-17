# CzmImagery

## 概述
CzmImagery 是继承自 CzmEarth3DObj 的影像图层对象类，用于在 3D 地球场景中创建和管理影像图层。支持自定义影像源、层级顺序等属性，可用于在地球表面显示各种地图影像。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制影像图层是否可见
- **事件**: showChanged

### source
- **类型**: CzmImagery.ProviderJsonType | null
- **默认值**: null
- **描述**: 影像源配置
- **事件**: sourceChanged

### layer
- **类型**: Cesium.ImageryLayer | null
- **默认值**: null
- **描述**: 影像图层实例
- **事件**: layerChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 影像图层层级顺序
- **事件**: zIndexChanged

### config
- **类型**: CzmImageryConfigType | null
- **默认值**: null
- **描述**: 影像图层配置
- **事件**: configChanged
- **快速示例**:
  ```javascript
  // 调整图像亮度、对比度
  imagery.config = {
    brightness: 1.2,
    contrast: 1.1,
    saturation: 1.3
  };
  
  // 设置影像范围和分屏显示
  imagery.config = {
    rectangle: [-120, 30, -110, 40],
    splitDirection: 'LEFT'
  };
  ```

### manager
- **类型**: ImageriesManager (getter)
- **描述**: 获取影像图层管理器，用于管理所有影像图层
- **事件**: 无

### presets
- **类型**: CzmEarth3DObj.PresetsType (静态只读)
- **描述**: 影像图层预设配置，包含多种常用影像源
- **事件**: 无

## 类型定义

```javascript
export namespace CzmImagery {
  export type ProviderJsonType = CzmImageryProviderJsonType
}

export type CzmSplitDirectionType = 'LEFT' | 'NONE' | 'RIGHT';
export type CzmTextureMinificationFilterType = 'NEAREST' | 'LINEAR' | 'NEAREST_MIPMAP_NEAREST' | 'LINEAR_MIPMAP_NEAREST' | 'NEAREST_MIPMAP_LINEAR' | 'LINEAR_MIPMAP_LINEAR';
export type CzmTextureMagnificationFilterType = 'NEAREST' | 'LINEAR';

export type CzmImageryConfigType = {
    rectangle?: [west: number, south: number, east: number, north: number];
    nightAlpha?: number;
    dayAlpha?: number;
    brightness?: number;
    contrast?: number;
    hue?: number;
    saturation?: number;
    gamma?: number;
    splitDirection?: CzmSplitDirectionType;
    minificationFilter?: CzmTextureMinificationFilterType;
    magnificationFilter?: CzmTextureMagnificationFilterType;
}
```

## 预设

### offline
- **描述**: 离线影像
- **默认值**: `{ type: "TileMapServiceImageryProvider", url: "${czm-path}/Assets/Textures/NaturalEarthII" }`

### taiwan
- **描述**: 台湾影像
- **默认值**: `{ type: "UrlTemplateImageryProvider", url: "${U32EarthOfficialAssetsDir}/default/imageries/taiwan/{z}/{x}/{y}.png", maximumLevel: 16 }`

### default
- **描述**: 默认影像
- **默认值**: 使用本地存储的默认影像或 NaturalEarthII 纹理

### tianditu_geo
- **描述**: 天地图-地理坐标系（EPSG:4326）。内置默认token，可通过修改source中的tk参数自行设置
- **默认值**: 使用天地图地理坐标系影像服务，支持多个子域名

### tianditu_mercator
- **描述**: 天地图-墨卡托投影（EPSG:3857，推荐）。内置默认token，可通过修改source中的tk参数自行设置
- **默认值**: 使用天地图墨卡托投影影像服务，支持多个子域名

### gaode_mercator
- **描述**: 高德地图-墨卡托切片
- **默认值**: `{ type: "UrlTemplateImageryProvider", url: "https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}", maximumLevel: 18 }`

### gaode_mercator_wgs84
- **描述**: 高德地图-墨卡托切片(WGS84)
- **默认值**: 使用高德地图墨卡托切片服务，转换为 WGS84 坐标系

### arcgis_imagery
- **描述**: ArcGIS 世界影像
- **默认值**: `{ type: "UrlTemplateImageryProvider", url: "//server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" }`

### xingtu_imagery
- **描述**: 星图地球影像。不输入token可使用但层级有限，输入token可查看更多层级
- **默认值**: 使用星图地球影像服务

### xingtu_imagery_marks
- **描述**: 星图地球影像地图注记。不输入token可使用但层级有限，输入token可查看更多层级
- **默认值**: 使用星图地球影像地图注记服务

### xingtu_terrain
- **描述**: 星图地球地形晕渲。不输入token可使用但层级有限，输入token可查看更多层级
- **默认值**: 使用星图地球地形晕渲服务

### xingtu_marks
- **描述**: 星图地球地形注记。不输入token可使用但层级有限，输入token可查看更多层级
- **默认值**: 使用星图地球地形注记服务

### lnglat_grid
- **描述**: 经纬度网格
- **默认值**: 使用 GridImageryProvider 创建经纬度网格，黑色背景白色线条

### mercator_grid
- **描述**: 墨卡托网格
- **默认值**: 使用 GridImageryProvider 创建墨卡托网格，黑色背景白色线条

### mercator_tile_info
- **描述**: 墨卡托瓦片信息，一般用于调试
- **默认值**: 使用 TileCoordinatesImageryProvider 显示墨卡托瓦片坐标

### lnglat_tile_info
- **描述**: 经纬度瓦片信息，一般用于调试
- **默认值**: 使用 TileCoordinatesImageryProvider 显示经纬度瓦片坐标

### single_image
- **描述**: 单张图片，当前会报错，以后要修复
- **默认值**: 使用 SingleTileImageryProvider 加载单张图片

### mercartor_grid_labels
- **描述**: 瓦片坐标标签
- **默认值**: 使用 GridLabelTileCoordinatesImageryProvider 显示墨卡托瓦片坐标标签

## 方法

### setDefaultImageryInLocalStorage(imagery)
- **类型**: 静态方法
- **参数**:
  - imagery: CzmEarth3DObj.PresetType - 影像图层预设配置
- **返回值**: void
- **描述**: 设置本地存储中的默认影像图层
- **示例**:
  ```javascript
  // czm_earth3d_2025是引入js库后就会有的全局变量
  czm_earth3d_2025.czm_earth3d_core.CzmImagery.setDefaultImageryInLocalStorage({
    type: 'custom_imagery',
    source: {
      type: 'WebMapTileService',
      url: 'https://example.com/tile/{z}/{y}/{x}'
    }
  });
  ```

### getManager(app)
- **类型**: 静态方法
- **参数**:
  - app: CzmEarth3DApp - 地球应用实例
- **返回值**: ImageriesManager
- **描述**: 获取影像图层管理器，用于管理所有影像图层
- **示例**:
  ```javascript
  // app是地球应用实例，通常为g_czmApps[0]
  const manager = czm_earth3d_2025.czm_earth3d_core.CzmImagery.getManager(app);
  ```

## 特殊功能
- 影像源管理：支持多种影像源类型配置
- 层级控制：通过 zIndex 控制影像图层层级顺序
- 预设配置：提供预设配置快速创建常用影像图层
- 自动管理：通过 ImageriesManager 自动管理影像图层的生命周期

## 使用示例

### 创建影像图层
```javascript
// 创建影像图层对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量，可以通过czm_earth3d_2025.czm_earth3d_core.CzmImagery获取到CzmImagery类
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);

// 设置影像源
imagery.source = {
  type: 'WebMapTileService',
  url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};

// 设置层级顺序
imagery.zIndex = 1;
```

### 使用预设创建（推荐）
```javascript
// 使用 setPreset 方法应用预设配置
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);
imagery.setPreset(imagery.presets.arcgis_imagery);

// 应用预设后，仍可自行修改 source 属性
imagery.source = { ...imagery.source, maximumLevel: 14 };
```

### 设置默认影像图层
```javascript
// 设置本地存储中的默认影像图层
// czm_earth3d_2025是引入js库后就会有的全局变量
czm_earth3d_2025.czm_earth3d_core.CzmImagery.setDefaultImageryInLocalStorage({
  type: 'default_imagery',
  source: {
    type: 'WebMapTileService',
    url: 'https://example.com/tile/{z}/{y}/{x}'
  }
});
```

### 控制影像图层显示
```javascript
// 显示/隐藏影像图层
imagery.show = true;
imagery.show = false;
```

### 多个影像图层管理
```javascript
// 创建多个影像图层
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const baseImagery = g_czmApps[0].createObjFromClass(CzmImagery);
baseImagery.source = {
  type: 'WebMapTileService',
  url: 'https://example.com/base/{z}/{y}/{x}'
};
baseImagery.zIndex = 0;

const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const overlayImagery = g_czmApps[0].createObjFromClass(CzmImagery);
overlayImagery.source = {
  type: 'WebMapTileService',
  url: 'https://example.com/overlay/{z}/{y}/{x}'
};
overlayImagery.zIndex = 1;
```

### 创建墨卡托经纬度网格和标签
```javascript
// 创建墨卡托网格
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
var grid = g_czmApps[0].createObjFromClass(CzmImagery)
grid.setPreset(grid.presets.mercator_grid)

// 创建墨卡托网格标签
var gridLabels = g_czmApps[0].createObjFromClass(CzmImagery)
gridLabels.setPreset(gridLabels.presets.mercartor_grid_labels)
```

### 配置影像图层属性
```javascript
// 调整图像显示效果（亮度、对比度、饱和度等）
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);
imagery.source = {
  type: 'WebMapTileService',
  url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};

// 调整图像效果
imagery.config = {
  brightness: 1.2,        // 亮度：默认1.0，值越大越亮
  contrast: 1.1,          // 对比度：默认1.0，值越大对比度越高
  saturation: 1.3,        // 饱和度：默认1.0，值越大颜色越鲜艳
  hue: 0.0,              // 色调偏移：默认0.0，范围-1.0到1.0
  gamma: 1.0,             // 伽马校正：默认1.0
  nightAlpha: 0.8,        // 夜间透明度：默认1.0（完全不透明）
  dayAlpha: 1.0          // 白天透明度：默认1.0（完全不透明）
};
```

### 设置影像显示范围
```javascript
// 限制影像图层只显示在指定矩形区域内
// 坐标格式：[west, south, east, north]，单位：度
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);
imagery.source = {
  type: 'UrlTemplateImageryProvider',
  url: 'https://example.com/{z}/{x}/{y}.png'
};

// 只显示中国区域（ approximate）
imagery.config = {
  rectangle: [73, 18, 135, 53]  // [西经, 南纬, 东经, 北纬]
};
```

### 分屏显示影像
```javascript
// 创建分屏效果，左右两侧显示不同的影像
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;

// 左侧影像
const leftImagery = g_czmApps[0].createObjFromClass(CzmImagery);
leftImagery.source = {
  type: 'UrlTemplateImageryProvider',
  url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};
leftImagery.config = {
  splitDirection: 'LEFT'
};

// 右侧影像
const rightImagery = g_czmApps[0].createObjFromClass(CzmImagery);
rightImagery.source = {
  type: 'UrlTemplateImageryProvider',
  url: 'https://example.com/another-source/{z}/{y}/{x}'
};
rightImagery.config = {
  splitDirection: 'RIGHT'
};
```

### 设置纹理过滤模式
```javascript
// 提高影像渲染质量或性能
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);
imagery.source = {
  type: 'UrlTemplateImageryProvider',
  url: 'https://example.com/{z}/{x}/{y}.png'
};

// 设置纹理过滤模式
imagery.config = {
  minificationFilter: 'LINEAR_MIPMAP_LINEAR',  // 缩小过滤：高质量（较慢）
  magnificationFilter: 'LINEAR'                // 放大过滤：线性插值
};
```

### 综合配置示例
```javascript
// 组合使用多个配置项
const { CzmImagery } = czm_earth3d_2025.czm_earth3d_core;
const imagery = g_czmApps[0].createObjFromClass(CzmImagery);
imagery.source = {
  type: 'UrlTemplateImageryProvider',
  url: 'https://example.com/{z}/{x}/{y}.png',
  maximumLevel: 18
};

// 综合配置
imagery.config = {
  // 限制显示区域
  rectangle: [100, 20, 120, 30],
  
  // 调整显示效果
  brightness: 1.15,
  contrast: 1.1,
  saturation: 1.2,
  gamma: 0.9,
  
  // 设置透明度
  nightAlpha: 0.7,
  dayAlpha: 0.95,
  
  // 提高渲染质量
  minificationFilter: 'LINEAR_MIPMAP_LINEAR',
  magnificationFilter: 'LINEAR'
};
```
