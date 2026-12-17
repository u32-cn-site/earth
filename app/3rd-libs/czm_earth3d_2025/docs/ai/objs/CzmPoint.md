# CzmPoint

## 概述

CzmPoint是CzmEarth3DObj的派生类,用于在3D地球场景中创建和管理点对象。该类支持自定义点样式、位置、大小等属性,适用于标记位置、显示坐标点、作为其他图形的基础元素等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制点是否可见
- **事件**: showChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式,控制点如何贴合地形
- **事件**: heightReferenceChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 点的坐标 [经度, 纬度, 高度],设置为null时隐藏点
- **事件**: lbhChanged

### pixelSize
- **类型**: number
- **默认值**: 6
- **描述**: 点的像素大小
- **事件**: pixelSizeChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 点的颜色(RGBA),默认为白色
- **事件**: colorChanged

### outlineColor
- **类型**: [number, number, number, number]
- **默认值**: [0, 0, 0, 1]
- **描述**: 点边框的颜色(RGBA),默认为黑色
- **事件**: outlineColorChanged

### outlineWidth
- **类型**: number
- **默认值**: 0
- **描述**: 点边框的宽度,默认为0表示无边框
- **事件**: outlineWidthChanged

### scaleByDistance
- **类型**: vmath.N4 | null
- **默认值**: null
- **描述**: 根据相机距离缩放点的大小,格式为[nearDistance, nearScale, farDistance, farScale]
- **事件**: scaleByDistanceChanged

### translucencyByDistance
- **类型**: vmath.N4 | null
- **默认值**: null
- **描述**: 根据相机距离调整点的透明度,格式为[nearDistance, nearAlpha, farDistance, farAlpha]
- **事件**: translucencyByDistanceChanged

### distanceDisplayCondition
- **类型**: vmath.N2 | null
- **默认值**: null
- **描述**: 控制点在特定距离范围内的可见性,格式为[nearDistance, farDistance]
- **事件**: distanceDisplayConditionChanged

### disableDepthTestDistance
- **类型**: number
- **默认值**: 0
- **描述**: 禁用深度测试的距离,设置为Number.POSITIVE_INFINITY时点始终显示在最前面
- **事件**: disableDepthTestDistanceChanged

### splitDirection
- **类型**: Cesium.SplitDirection
- **默认值**: Cesium.SplitDirection.NONE
- **描述**: 分屏显示方向
- **事件**: splitDirectionChanged

### collectionTag
- **类型**: string
- **默认值**: ""
- **描述**: 点集合标签，用于批量渲染性能优化
- **事件**: collectionTagChanged

#### 工作原理

**共享模式（collectionTag 非空）**：
- 多个 CzmPoint 设置相同的 collectionTag 后，会被合并到一个 CzmPoints 中批量渲染
- 减少 primitive 数量，提升渲染性能
- 适合大量静态点场景

**独占模式（collectionTag 为空字符串）**：
- 每个 CzmPoint 使用独立的 CzmPoints 渲染
- 灵活性高，但性能开销大
- 适合需要频繁更新单个点的场景

#### 性能权衡

**优势**：
- ✅ 显著减少 primitive 数量（2000个点可能只需1个primitive）
- ✅ 大幅提升 FPS
- ✅ 降低内存占用

**代价**：
- ❌ **任何一个点的属性变化都会触发整个 CzmPoints 重建**
- ❌ 不适合频繁更新单个点的场景
- ❌ 相同 collectionTag 的点必须具有一致的 heightReference（集合级属性）

> 注：点的绝大部分属性（pixelSize、color、outlineColor、outlineWidth、scaleByDistance、translucencyByDistance、distanceDisplayCondition、disableDepthTestDistance、splitDirection 等）都是个体属性，可以在共享模式下各自独立设置。仅 heightReference 是集合级属性，必须一致。

#### 使用建议

✅ **适合使用 collectionTag**：
- 大量静态点（散点标记、采样点、设备分布等）
- 点属性变化频率低
- 需要同时显示/隐藏同一组点

❌ **不适合使用 collectionTag**：
- 单个点频繁更新位置或样式
- 点数量较少（<100个）

#### 示例代码

```javascript
// 使用 collectionTag 进行批量渲染优化
const { CzmPoint } = czm_earth3d_2025.czm_earth3d_core;

// 创建1000个点，使用相同的 collectionTag
for (let i = 0; i < 1000; i++) {
  const point = g_czmApps[0].createObjFromClass(CzmPoint);
  point.collectionTag = 'sample_points';  // 相同tag，会合并渲染
  point.lbh = [116 + Math.random(), 39 + Math.random(), 0];
  point.pixelSize = 8;
}

// 独占模式（不使用 collectionTag）
const singlePoint = g_czmApps[0].createObjFromClass(CzmPoint);
singlePoint.collectionTag = '';  // 空字符串，独立渲染
singlePoint.lbh = [116.39, 39.9, 0];
```

**建议**：运行 `src/czm_earth3d_core/objs/common/CzmPoint/examples/collectionTag性能对比.js` 查看实际性能对比效果。

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在进行交互式创建
- **事件**: creatingChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 0.5) - 视距比例,用于计算相机到目标的距离
    - duration: number (默认: 500) - 飞行持续时间(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<any> | null
- **描述**: 控制相机飞行到点的最佳观察位置。如果点没有位置或无法获取相机信息则返回null

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建点,用户点击地球表面确定位置

## 特殊功能
- 交互式创建: 支持create()方法
- 相机飞行: 支持flyTo()方法
- 高度参考: 支持贴地、贴海、相对地面等多种高度参考模式
- 距离相关显示: 支持根据相机距离调整点的大小、透明度、可见性
- 深度测试控制: 支持禁用深度测试以确保点始终可见

## 使用示例

```javascript
// 创建点对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量，可以通过czm_earth3d_2025.czm_earth3d_core.CzmPoint获取到CzmPoint类
const { CzmPoint } = czm_earth3d_2025.czm_earth3d_core;
const point = g_czmApps[0].createObjFromClass(CzmPoint);

// 设置点位置
point.lbh = [116.404, 39.915, 0];  // 北京

// 设置点样式
point.pixelSize = 10;
point.color = [1, 0, 0, 1];        // 红色
point.outlineColor = [0, 0, 0, 1];  // 黑色边框
point.outlineWidth = 2;

// 飞行到点位置
point.flyTo();

// 根据相机距离缩放点的大小
// 在150米内点放大2倍,在15000000米外点缩小到0.5倍
point.scaleByDistance = [150.0, 2.0, 15000000.0, 0.5];

// 根据相机距离调整点的透明度
// 在150米内完全不透明,在15000000米外几乎透明
point.translucencyByDistance = [150.0, 1.0, 15000000.0, 0.2];

// 控制点在特定距离范围内的可见性
// 只在距离100米到1000米之间可见
point.distanceDisplayCondition = [100.0, 1000.0];

// 确保点始终可见,不被地形遮挡
point.disableDepthTestDistance = Number.POSITIVE_INFINITY;

// 设置高度参考模式为贴地
point.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND;

// 交互式创建点
await point.create();

// 飞行到点位置,使用自定义参数
point.flyTo({
  viewDistanceRatio: 1.5,  // 视距比例
  duration: 1000            // 飞行时间1秒
});

// 使用固定视距飞行
point.flyTo({
  viewDistance: 1000       // 固定视距1000米
});
```
