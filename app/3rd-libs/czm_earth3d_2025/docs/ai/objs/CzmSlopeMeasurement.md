# CzmSlopeMeasurement

## 概述
CzmSlopeMeasurement 是3D地球场景中的坡度坡向测量对象，继承自 CzmEarth3DObj。通过两个点确定一个斜坡方向，计算坡度和坡向，并使用 CzmCustomLabel 显示测量信息。适用于地形分析、坡度测量等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制坡度坡向测量对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 位置点数组（经度、纬度、高度），单位：度、度、米。只需要两个点：第一个点是起始点（低点），第二个点是终点（高点）
- **事件**: lbhsChanged

### angleMode
- **类型**: '-180~180' | '0~360'
- **默认值**: '-180~180'
- **描述**: 坡向的显示范围，'-180~180'表示-180度到180度，'0~360'表示0度到360度
- **事件**: angleModeChanged

### arcType
- **类型**: 'GEODESIC' | 'RHUMB'
- **默认值**: 'GEODESIC'
- **描述**: 测量对象的路径类型，'GEODESIC'表示遵循地球表面的geodesic路径，'RHUMB'表示遵循loxodrome路径
- **事件**: arcTypeChanged

### computedResult
- **类型**: { slope: number, aspect: number } | null
- **默认值**: null
- **描述**: 计算结果，包含坡度（度）和坡向（度）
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
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式坡度坡向测量对象创建流程，用户点击两个点确定测量位置
- **示例**:
  ```javascript
  const { CzmSlopeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmSlopeMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到坡度坡向测量对象位置，自动计算边界矩形，确保测量对象在视野中心
- **示例**:
  ```javascript
  await measurement.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，点击两个点确定测量位置
- 相机飞行：支持 flyTo() 方法
- 多点标绘：支持 MultiPointsCreator，限制为2个点
- 分析功能：支持计算坡度和坡向

## 类型定义
```javascript
export namespace CzmSlopeMeasurement {
    export type ComputedResultType = {
        slope: number           // 坡度（度）
        aspect: number          // 坡向（度）
    } | null

    export type AngleMode = '-180~180' | '0~360';
    export type ArcType = 'GEODESIC' | 'RHUMB';
}
```

## 使用示例

### 基本用法
```javascript
// 创建坡度坡向测量对象
const { CzmSlopeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmSlopeMeasurement);

// 设置测量位置点（只需要两个点）
measurement.lbhs = [
  [116.404, 39.915, 100],  // 起始点（低点）
  [116.405, 39.916, 200]   // 终点（高点）
];

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('坡度:', measurement.computedResult?.slope);
console.log('坡向:', measurement.computedResult?.aspect);
```

### 交互式创建
```javascript
const { CzmSlopeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmSlopeMeasurement);
await measurement.create();
```

### 调整显示参数
```javascript
const { CzmSlopeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmSlopeMeasurement);
measurement.lbhs = [
  [116.404, 39.915, 100],
  [116.405, 39.916, 200]
];

// 设置角度模式为0~360度
measurement.angleMode = '0~360';

// 设置路径类型为恒向线
measurement.arcType = 'RHUMB';
```
