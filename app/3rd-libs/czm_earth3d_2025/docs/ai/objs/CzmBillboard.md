# CzmBillboard

## 概述
CzmBillboard 是3D地球场景中的广告牌对象，用于在指定位置显示始终面向相机的图标、标记或标注，支持丰富的样式配置和交互功能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制广告牌是否可见
- **事件**: showChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式（NONE:绝对高度, CLAMP_TO_GROUND:贴地, CLAMP_TO_TOPOGRAPHY:贴地形, RELATIVE_TO_GROUND:相对地面）
- **事件**: heightReferenceChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 广告牌坐标 [经度, 纬度, 高度]，null时隐藏
- **事件**: lbhChanged

### image
- **类型**: string
- **默认值**: ""
- **描述**: 广告牌图像路径或URL
- **事件**: imageChanged

### scale
- **类型**: number
- **默认值**: 1.0
- **描述**: 广告牌缩放比例
- **事件**: scaleChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 广告牌颜色 RGBA
- **事件**: colorChanged

### pixelOffset
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 像素偏移量 [x, y]
- **事件**: pixelOffsetChanged

### rotation
- **类型**: number
- **默认值**: 0
- **描述**: 旋转角度（弧度）
- **事件**: rotationChanged

### horizontalOrigin
- **类型**: number
- **默认值**: 0
- **描述**: 水平锚点（0: CENTER, 1: LEFT, 2: RIGHT）
- **事件**: horizontalOriginChanged

### verticalOrigin
- **类型**: number
- **默认值**: 1
- **描述**: 垂直锚点（0: CENTER, 1: BOTTOM, 2: TOP）
- **事件**: verticalOriginChanged

### width
- **类型**: number | undefined
- **默认值**: undefined
- **描述**: 广告牌宽度（像素）
- **事件**: widthChanged

### height
- **类型**: number | undefined
- **默认值**: undefined
- **描述**: 广告牌高度（像素）
- **事件**: heightChanged

### scaleByDistance
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 根据距离缩放 [nearDist, nearScale, farDist, farScale]
- **事件**: scaleByDistanceChanged

### translucencyByDistance
- **类型**: [number, number, number, number] | null
- **默认值**: null
- **描述**: 根据距离调整透明度 [nearDist, nearAlpha, farDist, farAlpha]
- **事件**: translucencyByDistanceChanged

### distanceDisplayCondition
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 可见距离范围 [near, far]
- **事件**: distanceDisplayConditionChanged

### disableDepthTestDistance
- **类型**: number
- **默认值**: 0
- **描述**: 禁用深度测试的距离（POSITIVE_INFINITY始终禁用）
- **事件**: disableDepthTestDistanceChanged

### splitDirection
- **类型**: Cesium.SplitDirection
- **默认值**: Cesium.SplitDirection.NONE
- **描述**: 分屏显示方向
- **事件**: splitDirectionChanged

### sizeInMeters
- **类型**: boolean
- **默认值**: false
- **描述**: 是否以米为单位指定尺寸
- **事件**: sizeInMetersChanged

### collectionTag
- **类型**: string
- **默认值**: ""
- **描述**: 广告牌集合标签，用于批量渲染性能优化
- **事件**: collectionTagChanged

#### 工作原理

**共享模式（collectionTag 非空）**：
- 多个 CzmBillboard 设置相同的 collectionTag 后，会被合并到一个 CzmBillboards 中批量渲染
- 减少 primitive 数量，提升渲染性能
- 适合大量静态广告牌场景

**独占模式（collectionTag 为空字符串）**：
- 每个 CzmBillboard 使用独立的 CzmBillboards 渲染
- 灵活性高，但性能开销大
- 适合需要频繁更新单个广告牌的场景

#### 性能权衡

**优势**：
- ✅ 显著减少 primitive 数量（2000个广告牌可能只需1个primitive）
- ✅ 大幅提升 FPS
- ✅ 降低内存占用

**代价**：
- ❌ **任何一个广告牌的属性变化都会触发整个 CzmBillboards 重建**
- ❌ 不适合频繁更新单个广告牌的场景
- ❌ 相同 collectionTag 的广告牌必须具有一致的 heightReference（集合级属性）

> 注：广告牌的绝大部分属性（image、scale、color、pixelOffset、rotation、width、height、scaleByDistance、translucencyByDistance、distanceDisplayCondition、disableDepthTestDistance、splitDirection、sizeInMeters 等）都是个体属性，可以在共享模式下各自独立设置。仅 heightReference 是集合级属性，必须一致。

#### 使用建议

✅ **适合使用 collectionTag**：
- 大量静态广告牌（兴趣点、设备标记、资产分布等）
- 广告牌属性变化频率低
- 需要同时显示/隐藏同一组广告牌

❌ **不适合使用 collectionTag**：
- 单个广告牌频繁更新位置或样式
- 广告牌数量较少（<100个）

#### 示例代码

```javascript
// 使用 collectionTag 进行批量渲染优化
const { CzmBillboard } = czm_earth3d_2025.czm_earth3d_core;

// 创建1000个广告牌，使用相同的 collectionTag
for (let i = 0; i < 1000; i++) {
  const billboard = g_czmApps[0].createObjFromClass(CzmBillboard);
  billboard.collectionTag = 'poi_markers';  // 相同tag，会合并渲染
  billboard.lbh = [116 + Math.random(), 39 + Math.random(), 0];
  billboard.scale = 0.5;
}

// 独占模式（不使用 collectionTag）
const singleBillboard = g_czmApps[0].createObjFromClass(CzmBillboard);
singleBillboard.collectionTag = '';  // 空字符串，独立渲染
singleBillboard.lbh = [116.39, 39.9, 0];
```

**建议**：运行 `src/czm_earth3d_core/objs/common/CzmBillboard/examples/collectionTag性能对比.js` 查看实际性能对比效果。

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到广告牌的最佳观察位置

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建广告牌，用户点击地球表面确定位置

### creating
- **类型**: boolean
- **描述**: 是否正在交互式创建
- **事件**: creatingChanged

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 拾取：支持点击拾取事件
- 高度参考：支持贴地、贴海、相对高度等多种模式

## 使用示例

```javascript
// 创建广告牌对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量，可以通过czm_earth3d_2025.czm_earth3d_core.CzmBillboard获取到CzmBillboard类
const { CzmBillboard } = czm_earth3d_2025.czm_earth3d_core;
const billboard = g_czmApps[0].createObjFromClass(CzmBillboard);

// 设置广告牌位置
billboard.lbh = [116.404, 39.915, 0];

// 设置广告牌样式
billboard.image = 'path/to/icon.png';
billboard.scale = 1.5;
billboard.color = [1, 0, 0, 1];
billboard.pixelOffset = [0, -20];

// 设置高度参考模式为贴地
billboard.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND;

// 设置距离相关效果
billboard.scaleByDistance = [150.0, 2.0, 15000000.0, 0.5];
billboard.distanceDisplayCondition = [250.5, Number.MAX_VALUE];

// 飞行到广告牌位置
await billboard.flyTo();

// 交互式创建
const { CzmBillboard } = czm_earth3d_2025.czm_earth3d_core;
const billboard2 = g_czmApps[0].createObjFromClass(CzmBillboard);
await billboard2.create();
```
