# CzmGeoJson

## 概述
CzmGeoJson用于加载GeoJson格式数据并在3D地球场景中显示,支持点、线、面等多种几何类型。可自定义填充颜色、轮廓颜色、轮廓宽度等样式,支持贴地显示模式和拾取事件。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制是否显示
- **事件**: showChanged

### fill
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 填充颜色(RGBA)
- **事件**: fillChanged

### stroke
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 轮廓颜色(RGBA)。注意：clampToGround 时对 polygon 无效（Cesium 限制，贴地面不支持 outline），面要素描边请用 CzmPolylines
- **事件**: strokeChanged

### strokeWidth
- **类型**: number | null
- **默认值**: null
- **描述**: 轮廓宽度
- **事件**: strokeWidthChanged

### markerSymbol
- **类型**: string | null
- **默认值**: null
- **描述**: 点位符号文本
- **事件**: markerSymbolChanged

### markerColor
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 点位颜色(RGBA)
- **事件**: markerColorChanged

### markerSize
- **类型**: number | null
- **默认值**: null
- **描述**: 点位大小
- **事件**: markerSizeChanged

### clampToGround
- **类型**: boolean | null
- **默认值**: null
- **描述**: 是否贴地显示
- **事件**: clampToGroundChanged

### uri
- **类型**: string | null
- **默认值**: null
- **描述**: GeoJson文件URL路径。支持环境变量占位符（如 `${CzmEarth3DAssets}/…`、`${U32EarthOfficialAssetsDir}/default/geojson/…`），加载前由 `DynamicStrManager` 解析；`U32EarthOfficialAssetsDir` 异步探测切到线上时会自动重新加载
- **事件**: uriChanged

### data
- **类型**: any
- **默认值**: null
- **描述**: 直接传入的GeoJson数据对象
- **事件**: dataChanged

### loadFuncStr
- **类型**: string | null
- **默认值**: null
- **描述**: 加载后的自定义处理函数字符串
- **事件**: loadFuncStrChanged

### loadFun
- **类型**: ((dataSource: Cesium.GeoJsonDataSource) => void) | null
- **默认值**: null
- **描述**: 加载后的自定义处理函数
- **事件**: loadFunChanged

### impl
- **类型**: CzmGeoJsonImpl
- **描述**: GeoJson内部实现对象

### dataSource
- **类型**: Cesium.GeoJsonDataSource
- **描述**: Cesium GeoJson数据源对象

## 方法

### flyTo(options?)
- **参数**:
  - options.viewDistanceRatio: number (默认: 1.0) - 视图距离比例
  - options.duration: number (默认: 1.0) - 飞行持续时间(秒)
  - options.viewDistance: number (可选) - 固定视图距离
- **返回值**: ReturnType<typeof CzmEarth3DObj.prototype.flyTo>
- **描述**: 飞行到GeoJson数据范围
- **示例**:
  ```javascript
  await geoJson.flyTo({
    duration: 2.0,
    viewDistanceRatio: 1.5
  });
  ```

### constructor(createOptions)
- **参数**:
  - createOptions: CzmEarth3DObj.CreateOptions - 创建选项
- **描述**: 创建CzmGeoJson实例
- **示例**:
  ```javascript
  const geoJson = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmGeoJson, {
    id: 'geojson-1',
    name: '地图数据'
  });
  ```

## 特殊功能
- 多数据源支持:支持从URL加载或直接传入数据对象
- 自定义样式:支持填充、轮廓、点位符号等样式配置
- 贴地显示:支持将几何体贴合到地球表面
- 拾取事件:支持点击拾取（详见下方「拾取」）
- 相机飞行:支持飞行到数据范围
- 自定义处理:支持加载后的自定义处理函数

## 拾取

由 `CzmGeoJsonImpl/CzmGeoJsonPicking.ts` 实现（随数据源重建由 `ObjResettingWithEvent` 托管）：

```javascript
geoJson.pickedEvent.on(pickedObj => {
  console.log(pickedObj.lobj)                  // 被拾取的 CzmGeoJson 对象
  console.log(pickedObj.attachedInfo.entity)   // 命中的 Cesium.Entity（含 id / properties）
})
```

- **粒度是整个对象，不是单个 feature**：任一要素被点中，都以该 `CzmGeoJson` 对象上报；要区分要素，用 `attachedInfo.entity` 自查（`dataSource.entities` 里的实体）
- **过滤**：`show` 为 false 或 `allowPicking` 为 false 时不上报（`finalAllowPicking` 生效，含全局排除名单）
- **生效范围**：`CzmConsole` 点选/悬停、`pickingManager.czmPickingManager.pick()/drillPick()` 均可用；按经纬度的 `geoPickingManager.pointPick()/polygonPick()` **暂不支持**

## 使用示例

### 从URL加载GeoJson
```javascript
const { CzmGeoJson } = czm_earth3d_2025.czm_earth3d_core;
const geoJson = g_czmApps[0].createObjFromClass(CzmGeoJson);

// 设置数据源URL
geoJson.uri = '/path/to/data.geojson';

// 设置样式
geoJson.fill = [0.79, 0.91, 0.06, 0.2];  // 默认绿色填充
geoJson.stroke = [0.79, 0.91, 0.06, 1];   // 默认绿色轮廓
geoJson.strokeWidth = 2;

// 飞行到数据范围
await geoJson.flyTo();
```

### 直接传入GeoJson数据
```javascript
const { CzmGeoJson } = czm_earth3d_2025.czm_earth3d_core;
const geoJson = g_czmApps[0].createObjFromClass(CzmGeoJson);

// 设置数据对象
geoJson.data = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "北京" },
      "geometry": {
        "type": "Point",
        "coordinates": [116.39, 39.9]
      }
    }
  ]
};
```

### 自定义样式
```javascript
const { CzmGeoJson } = czm_earth3d_2025.czm_earth3d_core;
const geoJson = g_czmApps[0].createObjFromClass(CzmGeoJson);

// 设置填充颜色 - 半透明红色
geoJson.fill = [1, 0, 0, 0.5];

// 设置轮廓颜色 - 红色
geoJson.stroke = [1, 0, 0, 1];

// 设置轮廓宽度
geoJson.strokeWidth = 3;

// 设置点位样式
geoJson.markerSymbol = '●';
geoJson.markerColor = [1, 0, 0, 1];
geoJson.markerSize = 10;
```

### 贴地显示
```javascript
const { CzmGeoJson } = czm_earth3d_2025.czm_earth3d_core;
const geoJson = g_czmApps[0].createObjFromClass(CzmGeoJson);

geoJson.uri = '/path/to/data.geojson';

// 开启贴地显示
geoJson.clampToGround = true;
```

### 使用自定义处理函数
```javascript
const { CzmGeoJson } = czm_earth3d_2025.czm_earth3d_core;
const geoJson = g_czmApps[0].createObjFromClass(CzmGeoJson);

// 使用loadFun处理加载后的数据
geoJson.loadFun = (dataSource: Cesium.GeoJsonDataSource) => {
  // 遍历所有实体
  const entities = dataSource.entities.values;
  for (const entity of entities) {
    // 自定义处理每个实体
    console.log('Entity:', entity.name);
  }
};

geoJson.uri = '/path/to/data.geojson';
```

### 完整示例
```javascript
// 创建GeoJson对象
const geoJson = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmGeoJson, {
  id: 'china-provinces',
  name: '中国省份数据'
})!;

// 从URL加载数据
geoJson.uri = '/data/china-provinces.geojson';

// 设置样式
geoJson.fill = [0.2, 0.6, 1.0, 0.3];  // 蓝色半透明填充
geoJson.stroke = [0.2, 0.6, 1.0, 1];  // 蓝色轮廓
geoJson.strokeWidth = 2;

// 设置点位样式
geoJson.markerSymbol = '★';
geoJson.markerColor = [1.0, 0.8, 0.0, 1.0];  // 金色
geoJson.markerSize = 12;

// 贴地显示
geoJson.clampToGround = true;

// 飞行到数据范围
await geoJson.flyTo({
  duration: 2.0,
  viewDistanceRatio: 2.0
});
```
