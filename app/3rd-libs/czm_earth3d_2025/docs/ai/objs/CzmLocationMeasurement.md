# CzmLocationMeasurement

## 概述
CzmLocationMeasurement 是3D地球场景中的位置测量对象，继承自 CzmEarth3DObj。用于显示指定位置的经纬度坐标信息，支持格式化显示和交互式创建。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制位置测量对象是否可见
- **事件**: showChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 位置坐标（经度、纬度、高度），单位：度、度、米。设置为null时隐藏位置测量对象
- **事件**: lbhChanged

### computedResult
- **类型**: { lbh: [number, number, number]; formattedLocation: string } | null
- **默认值**: null
- **描述**: 计算结果，包含经纬度坐标和格式化位置信息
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
- **描述**: 启动交互式位置测量对象创建流程，用户点击一个点确定测量位置
- **示例**:
  ```javascript
  const { CzmLocationMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmLocationMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到位置测量对象的最佳观察位置
- **示例**:
  ```javascript
  await measurement.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击一个点确定位置
- 相机飞行：支持 flyTo() 方法
- 单点标绘：使用 SinglePointCreator
- 位置格式化：自动格式化并显示经纬度信息

## 类型定义

```javascript
export namespace CzmLocationMeasurement {
    export type ComputedResultType = {
        lbh: [number, number, number]
        formattedLocation: string
    } | null
}
```

## 使用示例

### 基本使用
```javascript
// 创建位置测量对象
const { CzmLocationMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmLocationMeasurement);

// 设置测量位置
measurement.lbh = [116.404, 39.915, 0];  // 北京

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('坐标:', measurement.computedResult?.lbh);
console.log('格式化位置:', measurement.computedResult?.formattedLocation);

// 隐藏位置测量对象
measurement.lbh = null;
```

### 交互式创建
```javascript
const { CzmLocationMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmLocationMeasurement);
await measurement.create();
```
