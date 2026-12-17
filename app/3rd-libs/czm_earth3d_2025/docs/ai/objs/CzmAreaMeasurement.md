# CzmAreaMeasurement

## 概述
CzmAreaMeasurement 是3D地球场景中的面积测量对象，继承自 CzmEarth3DObj。用于在3D地球上创建和管理面积测量功能，通过多边形区域显示面积信息，自动计算并显示多边形面积。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制面积测量对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 多边形顶点坐标数组（经度、纬度、高度），单位：度、度、米
- **事件**: lbhsChanged

### labelTextFormatFunc
- **类型**: LabelTextFormatFuncType | null
- **默认值**: null
- **描述**: 标签文本格式化函数，用于自定义面积测量对象的标签显示内容。设置为 null 时使用默认格式化
- **事件**: labelTextFormatFuncChanged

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
- **描述**: 启动交互式面积测量对象创建流程，用户点击多个点确定测量多边形（至少3个点）

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到面积测量对象的最佳观察位置

## 类型定义

```javascript
export namespace CzmAreaMeasurement {
    export type LabelTextFormatFuncType = (data: {
        lbhs: [number, number, number][]
        area: number
    }) => string
}
```

## 使用示例

### 基本使用
```javascript
const { CzmAreaMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmAreaMeasurement);

// 设置测量多边形顶点
measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.915, 0],
  [116.405, 39.916, 0],
  [116.404, 39.916, 0]
];
```

### 交互式创建
```javascript
const { CzmAreaMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmAreaMeasurement);

// 启动交互式创建，用户点击地球表面确定多边形顶点
await measurement.create();
console.log('面积测量对象创建成功！位置：', measurement.lbhs);
```

### 自定义标签格式
```javascript
const { CzmAreaMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmAreaMeasurement);

measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.915, 0],
  [116.405, 39.916, 0],
  [116.404, 39.916, 0]
];

// 自定义标签显示格式
measurement.labelTextFormatFunc = ({ lbhs, area }) => {
    if (area >= 1000000) {
        return `${(area / 1000000).toFixed(2)} 平方公里`
    }
    return `${area.toFixed(2)} 平方米`
};

// 恢复默认格式
measurement.labelTextFormatFunc = null;
```

### 飞行到测量位置
```javascript
const { CzmAreaMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmAreaMeasurement);

measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.915, 0],
  [116.405, 39.916, 0],
  [116.404, 39.916, 0]
];

// 使用默认选项飞行到测量位置
await measurement.flyTo();

// 自定义飞行选项
await measurement.flyTo({
  viewDistanceRatio: 1.5,
  duration: 1000
});

// 使用固定视距飞行
await measurement.flyTo({
  viewDistance: 1000
});
```
