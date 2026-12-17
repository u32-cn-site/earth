# CzmPolyline

## 概述
CzmPolyline 是 3D 地球场景中的折线对象，继承自 CzmEarth3DObj。用于在三维地球上创建和管理单条折线，支持自定义样式、高度、弧线类型等属性。适用于表示路径、边界、连接线等地理要素。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制折线是否可见
- **事件**: showChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型（相对于地面、椭球面等）
- **事件**: heightReferenceChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 折线顶点坐标数组，每个顶点为 [经度, 纬度, 高度]
- **事件**: lbhsChanged

### width
- **类型**: number
- **默认值**: 1
- **描述**: 折线宽度
- **事件**: widthChanged

### arcType
- **类型**: CzmPolyline.ArcType ('NONE' | 'GEODESIC' | 'RHUMB')
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型（直线、大地线、恒向线）
- **事件**: arcTypeChanged

### granularity
- **类型**: number
- **默认值**: Math.PI * 2 / 360
- **描述**: 折线细分粒度（弧度）
- **事件**: granularityChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 折线颜色（RGBA）
- **事件**: colorChanged

### depthTest
- **类型**: boolean
- **默认值**: true
- **描述**: 是否启用深度测试
- **事件**: depthTestChanged

### ground
- **类型**: boolean
- **默认值**: false
- **描述**: 是否贴地显示
- **事件**: groundChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 层级顺序
- **事件**: zIndexChanged

### height
- **类型**: number | null
- **默认值**: null
- **描述**: 覆盖高度
- **事件**: heightChanged

### materialJson
- **类型**: CzmMaterialJsonType | null
- **默认值**: null
- **描述**: 材质 JSON 配置
- **事件**: materialJsonChanged

### classificationType
// TODD：待补充！

### collectionTag
- **类型**: string
- **默认值**: ""
- **描述**: 折线集合标签，用于批量渲染性能优化
- **事件**: collectionTagChanged

#### 工作原理

**共享模式（collectionTag 非空）**：
- 多个 CzmPolyline 设置相同的 collectionTag 后，会被合并到一个 CzmPolylines 中批量渲染
- 减少 primitive 数量，提升渲染性能
- 适合大量静态折线场景

**独占模式（collectionTag 为空字符串）**：
- 每个 CzmPolyline 使用独立的 CzmPolylines 渲染
- 灵活性高，但性能开销大
- 适合需要频繁更新单个折线的场景

#### 性能权衡

**优势**：
- ✅ 显著减少 primitive 数量（2000条折线可能只需1个primitive）
- ✅ 大幅提升 FPS
- ✅ 降低内存占用

**代价**：
- ❌ **任何一条折线的属性变化都会触发整个 CzmPolylines 重绘**
- ❌ 不适合频繁更新单个折线的场景
- ❌ 相同 collectionTag 的折线必须具有一致的某些属性（heightReference、depthTest、depthMask、ground、zIndex、materialJson）

#### 使用建议

✅ **适合使用 collectionTag**：
- 大量静态折线（路网、管线、航线等）
- 折线属性变化频率低
- 需要同时显示/隐藏同一组折线

❌ **不适合使用 collectionTag**：
- 单个折线频繁更新位置或样式
- 需要独立控制每条折线的属性
- 折线数量较少（<100条）

#### 示例代码

```javascript
// 使用 collectionTag 进行批量渲染优化
const { CzmPolyline } = czm_earth3d_2025.czm_earth3d_core;

// 创建1000条折线，使用相同的 collectionTag
for (let i = 0; i < 1000; i++) {
  const polyline = g_czmApps[0].createObjFromClass(CzmPolyline);
  polyline.collectionTag = 'road_network';  // 相同tag，会合并渲染
  polyline.lbhs = generateRandomLbhs();     // 生成随机坐标
  polyline.color = [1, 0, 0, 1];            // 红色
  polyline.width = 2;
}

// 创建另一组折线，使用不同的 collectionTag
for (let i = 0; i < 500; i++) {
  const polyline = g_czmApps[0].createObjFromClass(CzmPolyline);
  polyline.collectionTag = 'pipeline_network';  // 不同tag，独立渲染
  polyline.lbhs = generateRandomLbhs();
  polyline.color = [0, 1, 0, 1];  // 绿色
}

// 独占模式（不使用 collectionTag）
const singlePolyline = g_czmApps[0].createObjFromClass(CzmPolyline);
singlePolyline.collectionTag = '';  // 空字符串，独立渲染
singlePolyline.lbhs = [[116.39, 39.9, 0], [121.47, 31.23, 0]];
```

#### 性能对比说明

collectionTag 能显著提升大量折线的渲染性能，具体提升效果取决于：

- **折线数量**：数量越大，性能提升越明显
- **硬件配置**：GPU性能、内存等
- **折线复杂度**：点数、弧线类型、材质等
- **属性变化频率**：频繁更新会抵消性能优势

**建议**：运行 `src/czm_earth3d_core/objs/common/CzmPolyline/examples/collectionTag性能对比.js` 查看实际性能对比效果。

> 注：不同场景下性能差异很大，建议在实际环境中测试

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在交互式创建中
- **事件**: creatingChanged

## 方法

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式折线创建流程，用户点击多个点确定折线位置
- **示例**:
  ```javascript
  const { CzmPolyline } = czm_earth3d_2025.czm_earth3d_core;
  const polyline = g_czmApps[0].createObjFromClass(CzmPolyline);
  await polyline.create();
  polyline.color = [0, 1, 0, 1];
  ```

### flyTo(options?)
- **参数**:
  - options.viewDistanceRatio: number (默认: 1.0) - 视距比例
  - options.duration: number (默认: 2.0) - 飞行时长（秒）
  - options.viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到折线的最佳观察位置
- **示例**:
  ```javascript
  await polyline.flyTo({
    viewDistanceRatio: 1.5,
    duration: 3.0
  });
  ```

## 特殊功能
- 交互式创建：支持多点创建器交互式创建折线
- 相机飞行：支持 flyTo() 方法飞行到最佳视角
- 拾取：支持点击拾取事件
- 地面折线：支持贴地显示（ground = true）

## 类型定义

```javascript
export namespace CzmPolyline {
    export type ArcType = 'NONE' | 'GEODESIC' | 'RHUMB';
}
```

## 使用示例

```javascript
// 创建折线对象
const { CzmPolyline } = czm_earth3d_2025.czm_earth3d_core;
const polyline = g_czmApps[0].createObjFromClass(CzmPolyline);

// 设置折线顶点
polyline.lbhs = [
  [116.404, 39.915, 0],  // 北京
  [121.474, 31.230, 0],  // 上海
  [113.264, 23.129, 0]   // 广州
];

// 设置折线样式
polyline.width = 3;
polyline.color = [1, 0, 0, 1];  // 红色
polyline.arcType = 'GEODESIC';  // 大地线

// 飞行到折线视角
await polyline.flyTo();

// 交互式创建折线
const { CzmPolyline } = czm_earth3d_2025.czm_earth3d_core;
const polyline2 = g_czmApps[0].createObjFromClass(CzmPolyline);
polyline2.color = [0, 1, 0, 1];  // 绿色
polyline2.ground = true;         // 贴地
await polyline2.create();
```
