# CzmDirectionMeasurement

## 概述
CzmDirectionMeasurement 是3D地球场景中的方位角测量对象，继承自 CzmEarth3DObj。用于测量两点之间的方向与正北方向的夹角，支持多种角度模式和弧线类型。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制方位角测量对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 位置点数组（经度、纬度、高度），单位：度、度、米。只需要两个点：第一个点是起始点，第二个点是终点
- **事件**: lbhsChanged

### startAngle
- **类型**: number
- **默认值**: 0
- **描述**: 起始角度（度），用于计算相对方位角的基准角度，正北方向为0度
- **事件**: startAngleChanged

### angleMode
- **类型**: '-180~180' | '0~360'
- **默认值**: '-180~180'
- **描述**: 角度模式，'-180~180'表示-180度到180度，'0~360'表示0度到360度
- **事件**: angleModeChanged

### arcType
- **类型**: 'GEODESIC' | 'RHUMB'
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型，'GEODESIC'表示遵循地球表面的geodesic路径，'RHUMB'表示遵循loxodrome路径
- **事件**: arcTypeChanged

### computedResult
- **类型**: { heading: number; relativeHeading: number } | null
- **默认值**: null
- **描述**: 计算结果，包含方位角和相对起始角度的方位角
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
- **描述**: 启动交互式方位角测量对象创建流程，用户点击两个点确定测量位置
- **示例**:
  ```javascript
  const { CzmDirectionMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmDirectionMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到方位角测量对象的最佳观察位置
- **示例**:
  ```javascript
  await measurement.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击两个点确定方向
- 相机飞行：支持 flyTo() 方法
- 多点标绘：使用 MultiPointsCreator（固定2个点）
- 方位角计算：自动计算方位角和相对方位角

## 类型定义

```javascript
export namespace CzmDirectionMeasurement {
    export type ComputedResultType = {
        heading: number          // 方位角（度）
        relativeHeading: number  // 相对起始角度的方位角（度）
    } | null

    export type AngleMode = '-180~180' | '0~360';
    export type ArcType = 'GEODESIC' | 'RHUMB';
}
```

## 使用示例

### 基本使用
```javascript
// 创建方位角测量对象
const { CzmDirectionMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmDirectionMeasurement);

// 设置测量位置点（只需要两个点）
measurement.lbhs = [
  [116.404, 39.915, 0],  // 起始点
  [116.405, 39.916, 0]   // 终点
];

// 设置起始角度（可选）
measurement.startAngle = 0;  // 正北方向为0度

// 设置角度模式
measurement.angleMode = '0~360';

// 设置弧线类型
measurement.arcType = 'GEODESIC';

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('方位角:', measurement.computedResult?.heading);
console.log('相对方位角:', measurement.computedResult?.relativeHeading);
```

### 交互式创建
```javascript
const { CzmDirectionMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmDirectionMeasurement);
await measurement.create();
```
