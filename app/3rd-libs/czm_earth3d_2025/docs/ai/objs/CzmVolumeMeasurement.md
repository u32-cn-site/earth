# CzmVolumeMeasurement

## 概述
CzmVolumeMeasurement 是3D地球场景中的体积测量对象，继承自 CzmEarth3DObj。通过 CzmPolygon 显示拉伸后的体块，并使用 CzmCustomLabel 在体块中心位置显示体积和面积信息。适用于土方计算、建筑体积估算等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制体积测量对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: []
- **描述**: 多边形顶点坐标数组（经度、纬度、高度），单位：度、度、米。面积计算只使用经纬度，不受高度值影响。**注意**：第一个顶点的高度值（lbhs[0][2]）会与bottomHeight属性保持双向同步，最后一个顶点的高度值（lbhs[lbhs.length-1][2]）会与topHeight属性保持双向同步
- **事件**: lbhsChanged

### bottomHeight
- **类型**: number
- **默认值**: 0
- **描述**: 底部高度值（米），用于设置体块的底部高度。**该属性与lbhs[0][2]（第一个顶点的高度值）保持双向同步**：
  - 修改bottomHeight会自动更新lbhs[0][2]
  - 修改lbhs会自动将bottomHeight同步为lbhs[0][2]
  - 这种设计确保交互式创建时，用户拾取的第一个点的高度就作为底部高度
- **事件**: bottomHeightChanged

### topHeight
- **类型**: number
- **默认值**: 100
- **描述**: 顶部高度值（米），用于设置体块的顶部高度。**该属性与lbhs[lbhs.length-1][2]（最后一个顶点的高度值）保持双向同步**：
  - 修改topHeight会自动更新lbhs[lbhs.length-1][2]
  - 修改lbhs会自动将topHeight同步为lbhs[lbhs.length-1][2]
  - 这种设计确保交互式创建时，用户拾取的最后一个点的高度就作为顶部高度
- **事件**: topHeightChanged

### computedResult
- **类型**: { volume: number, area: number } | null
- **默认值**: null
- **描述**: 计算结果，包含体块体积（立方米）和底面积（平方米）
- **事件**: computedResultChanged

### labelTextFormatFunc
- **类型**: LabelTextFormatFuncType | null
- **默认值**: null
- **描述**: 标签文本格式化函数，用于自定义体积测量对象的标签显示内容。设置为 null 时使用默认格式化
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
  - parentContext: WorkRunningContext (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式体积测量对象创建流程，用户点击多个点确定测量多边形（至少3个点）
- **示例**:
  ```javascript
  const { CzmVolumeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
  const measurement = g_czmApps[0].createObjFromClass(CzmVolumeMeasurement);
  await measurement.create();
  ```

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void>
- **描述**: 飞行到体积测量对象位置，自动计算边界矩形，确保体积测量对象在视野中心
- **示例**:
  ```javascript
  // 使用默认选项飞行
  measurement.flyTo();

  // 自定义飞行选项
  measurement.flyTo({
    viewDistanceRatio: 1.5,
    duration: 1000
  });
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，点击多个点确定多边形
- 相机飞行：支持 flyTo() 方法
- 多点标绘：支持 MultiPointsCreator，至少3个点
- 分析功能：支持计算体积和面积

## 类型定义
```javascript
export namespace CzmVolumeMeasurement {
    export type ComputedResultType = {
        /** 体积（立方米） */
        volume: number
        /** 底面积（平方米） */
        area: number
    } | null

    /**
     * 标签文本格式化函数类型
     * @param data - 格式化数据
     * @param data.lbhs - 多边形顶点坐标数组（经度、纬度、高度）
     * @param data.bottomHeight - 底部高度（米）
     * @param data.topHeight - 顶部高度（米）
     * @param data.computedResult - 计算结果，包含体积和面积
     * @returns 格式化后的标签文本字符串
     */
    export type LabelTextFormatFuncType = (data: {
        lbhs: [number, number, number][]
        bottomHeight: number
        topHeight: number
        computedResult: ComputedResultType
    }) => string
}
```

## 使用示例

### 基本用法
```javascript
// 创建体积测量对象
const { CzmVolumeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmVolumeMeasurement);

// 设置测量多边形顶点
measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.915, 0],
  [116.405, 39.916, 0],
  [116.404, 39.916, 0]
];

// 设置高度范围（米）
measurement.bottomHeight = 100;  // 底部高度
measurement.topHeight = 300;     // 顶部高度，体块高度 = topHeight - bottomHeight = 200米

// 飞行到测量位置
await measurement.flyTo();

// 获取计算结果
console.log('体积:', measurement.computedResult?.volume, '立方米');
console.log('面积:', measurement.computedResult?.area, '平方米');
```

### 自定义标签格式
```javascript
const { CzmVolumeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmVolumeMeasurement);

measurement.lbhs = [
  [116.404, 39.915, 0],
  [116.405, 39.915, 0],
  [116.405, 39.916, 0],
  [116.404, 39.916, 0]
];

measurement.bottomHeight = 100;
measurement.topHeight = 300;

// 自定义显示格式
measurement.labelTextFormatFunc = ({ bottomHeight, topHeight, computedResult }) => {
    const { volume, area } = computedResult
    const height = topHeight - bottomHeight
    return `体积: ${volume.toFixed(0)} m³\n面积: ${area.toFixed(0)} m²\n高度: ${height.toFixed(0)} m`
}

// 恢复默认格式
measurement.labelTextFormatFunc = null
```

### 交互式创建
```javascript
// 创建测量对象并启动交互式创建流程
const { CzmVolumeMeasurement } = czm_earth3d_2025.czm_earth3d_core;
const measurement = g_czmApps[0].createObjFromClass(CzmVolumeMeasurement);
await measurement.create(); // 等待用户点击至少3个点

// 设置高度范围
measurement.bottomHeight = 50;
measurement.topHeight = 200;
```

## 注意事项
- 至少需要3个点才能形成有效的多边形
- **bottomHeight与lbhs[0][2]双向同步**：修改任一属性都会自动同步到另一个，交互式创建时第一个点的高度自动作为底部高度
- **topHeight与lbhs[lbhs.length-1][2]双向同步**：修改任一属性都会自动同步到另一个，交互式创建时最后一个点的高度自动作为顶部高度
- 体积计算使用多边形底面积乘以高度差（topHeight - bottomHeight）
- 如果需要保持底面积不变但改变高度，建议直接修改bottomHeight和topHeight属性
