# CzmDistancesMeasurement

## 概述
CzmDistancesMeasurement 是3D地球场景中的距离测量对象，继承自 CzmEarth3DObj。用于测量多个点之间的距离信息，支持显示详细或简化的距离信息。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制距离测量对象是否可见
- **事件**: showChanged

### detail
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示详细信息，控制距离测量对象是否显示详细的距离信息
- **事件**: detailChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 位置点数组（经度、纬度、高度），单位：度、度、米
- **事件**: lbhsChanged

### arcType
- **类型**: 'NONE' | 'GEODESIC' | 'RHUMB'
- **默认值**: 'GEODESIC'
- **描述**: 弧线类型，控制距离计算和折线显示时使用的弧线类型：
  - **NONE** - 直线（笛卡尔坐标系下的欧几里得距离）
  - **GEODESIC** - 地理直线/测地线（考虑地球曲率的大地测量距离，默认）
  - **RHUMB** - 地理恒向线/等角线（保持恒定方位角的航线距离）
  - **重要**：修改此属性会同时影响距离计算和折线显示，确保视觉和数值一致
- **事件**: arcTypeChanged


### computedResult
- **类型**: { accumDistances: number[] } | null
- **默认值**: null
- **描述**: 计算结果，包含累计距离数组
- **事件**: computedResultChanged

### labelTextFormatFunc
- **类型**: LabelTextFormatFuncType | null
- **默认值**: null
- **描述**: 标签文本格式化函数，用于自定义距离测量对象的标签显示内容。距离测量有多个标签（每个点一个标签，每条线段一个标签），该函数会为每个标签分别调用。设置为 null 时使用默认格式化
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
- **描述**: 启动交互式距离测量对象创建流程，用户点击多个点确定测量位置（至少2个点）
- **示例**:
  ```javascript
  const { CzmDistancesMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmDistancesMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到距离测量对象的最佳观察位置
- **示例**:
  ```javascript
  await measurement.flyTo();
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击多个点确定距离
- 相机飞行：支持 flyTo() 方法
- 多点标绘：使用 MultiPointsCreator
- 距离计算：自动计算点与点之间的累计距离
- 弧线联动：arcType 属性会同时影响距离计算和折线显示，确保显示和计算一致

## 类型定义

```javascript
export namespace CzmDistancesMeasurement {
    /**
     * 弧线类型
     * - NONE: 直线（笛卡尔坐标系下的欧几里得距离）
     * - GEODESIC: 大地线（考虑地球曲率的大地测量距离）
     * - RHUMB: 地理恒向线/等角线（保持恒定方位角的航线距离）
     */
    export type ArcType = 'NONE' | 'GEODESIC' | 'RHUMB';

    export type ComputedResultType = {
        /** 累计距离数组（米），accumDistances[i] 表示从起点到第 i+2 个点的距离 */
        accumDistances: number[]
    } | null

    /**
     * 标签文本格式化函数类型
     * @param data - 格式化数据
     * @param data.pointIndex - 点索引，-1 表示线段标签，>=0 表示点标签
     * @param data.segmentIndex - 线段索引（仅当 pointIndex 为 -1 时有值）
     * @param data.lbhs - 位置点数组（经度、纬度、高度）
     * @param data.detail - 是否显示详细信息
     * @param data.computedResult - 计算结果
     * @param data.accumDistances - 累计距离数组
     * @param data.distances - 每段距离数组
     * @param data.totalDistance - 总距离（米）
     * @returns 格式化后的标签文本字符串
     */
    export type LabelTextFormatFuncType = (data: {
        pointIndex: number
        segmentIndex?: number
        lbhs: [number, number, number][]
        detail: boolean
        computedResult: ComputedResultType
        accumDistances: number[]
        distances: number[]
        totalDistance: number
    }) => string
}
```

## 使用示例

### 基本使用
```javascript
// 创建距离测量对象
const { CzmDistancesMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmDistancesMeasurement);

// 设置测量位置点
measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.916, 0],
  [116.406, 39.917, 0]
];

// 设置是否显示详细信息
measurement.detail = true;

// 设置弧线类型（可选）
// 注意：arcType 会同时影响距离计算和折线显示，确保视觉和数值一致
measurement.arcType = 'GEODESIC'; // 大地线（默认，考虑地球曲率）
// measurement.arcType = 'NONE';    // 直线（笛卡尔距离）
// measurement.arcType = 'RHUMB';   // 恒向线

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('累计距离:', measurement.computedResult?.accumDistances);
```

### 自定义标签格式
```javascript
const { CzmDistancesMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmDistancesMeasurement);

measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.916, 0],
  [116.406, 39.917, 0]
];

// 自定义标签显示格式
measurement.labelTextFormatFunc = ({ pointIndex, totalDistance, distances, segmentIndex }) => {
    // 起点标签
    if (pointIndex === 0) return "起"

    // 终点标签
    if (pointIndex === measurement.lbhs.length - 1) return `总长: ${totalDistance.toFixed(0)}m`

    // 中间点标签
    if (pointIndex > 0 && pointIndex < measurement.lbhs.length - 1) return `${pointIndex}`

    // 线段标签
    if (pointIndex === -1 && segmentIndex !== undefined) {
        return `${distances[segmentIndex].toFixed(0)}m`
    }

    return ""
}

// 恢复默认格式
measurement.labelTextFormatFunc = null
```

### 交互式创建
```javascript
const { CzmDistancesMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmDistancesMeasurement);
await measurement.create();
```
