# CzmHeightMeasurement

## 概述
CzmHeightMeasurement 是3D地球场景中的高度测量对象，继承自 CzmEarth3DObj。用于测量两点之间的高度差，显示基准点和测量点的高度信息。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制高度测量对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 位置点数组（经度、纬度、高度），单位：度、度、米。只需要两个点：第一个点是基准点，第二个点是测量点
- **事件**: lbhsChanged

### computedResult
- **类型**: { heightDifference: number; startPointHeight: number; endPointHeight: number } | null
- **默认值**: null
- **描述**: 计算结果，包含高度差、起点高度和终点高度
- **事件**: computedResultChanged

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在交互式创建
- **事件**: creatingChanged

## 方法

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式高度测量对象创建流程，用户点击两个点确定测量位置
- **示例**:
  ```javascript
  const { CzmHeightMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmHeightMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到高度测量对象的最佳观察位置
- **示例**:
  ```javascript
  await measurement.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击两个点确定高度差
- 相机飞行：支持 flyTo() 方法
- 多点标绘：使用 MultiPointsCreator（固定2个点）
- 高度差计算：自动计算两点之间的高度差

## 类型定义

```javascript
export namespace CzmHeightMeasurement {
    export type ComputedResultType = {
        heightDifference: number
        startPointHeight: number
        endPointHeight: number
    } | null
}
```

## 使用示例

### 基本使用
```javascript
// 创建高度测量对象
const { CzmHeightMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmHeightMeasurement);

// 设置测量位置点（只需要两个点）
measurement.lbhs = [
  [116.404, 39.915, 100],  // 第一个点（基准点）
  [116.405, 39.916, 250]   // 第二个点（测量点）
];

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('高度差:', measurement.computedResult?.heightDifference);
console.log('起点高度:', measurement.computedResult?.startPointHeight);
console.log('终点高度:', measurement.computedResult?.endPointHeight);
```

### 交互式创建
```javascript
const { CzmHeightMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmHeightMeasurement);
await measurement.create();
```
