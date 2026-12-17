# CzmPltEllipse

## 概述
CzmPltEllipse 是椭圆标绘对象类，继承自 CzmEarth3DObj。用于在 3D 地球场景中创建和管理椭圆标绘对象，支持通过三点（中心点、X轴点、Y轴点）或几何参数定义椭圆。适用于需要绘制椭圆区域、圆形区域或需要进行椭圆覆盖分析的场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: undefined
- **描述**: 椭圆的控制点数组（经度, 纬度, 高度）。顺序为：[中心点, X轴端点（决定半径和旋转角bearing）, Y轴端点]
- **事件**: lbhsChanged

### geometryParams
- **类型**: CzmPltEllipse.GeometryParams | null
- **默认值**: null
- **描述**: 椭圆的几何参数，包含中心点坐标 `xyz_center`、半径 `radiusX`, `radiusY` 和旋转角 `bearing`
- **事件**: geometryParamsChanged

### lbhComputedInfo
- **类型**: CzmPltEllipse.GeometryParams | null
- **默认值**: null
- **描述**: (已废弃) 请使用 `geometryParams` 属性
- **事件**: lbhComputedInfoChanged

### plottingConfig
- **类型**: Partial<CzmPlottingConfigType>
- **默认值**: undefined
- **描述**: (已废弃) 标绘样式配置，建议使用 `outlineColor`、`fillColor` 等独立属性
- **事件**: plottingConfigChanged

### outlineColor
- **类型**: vmath.N4 | null
- **默认值**: null
- **描述**: 轮廓线颜色
- **事件**: outlineColorChanged

### outlineWidth
- **类型**: number | null
- **默认值**: null
- **描述**: 轮廓线宽度
- **事件**: outlineWidthChanged

### showOutline
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示轮廓线
- **事件**: showOutlineChanged

### fillColor
- **类型**: vmath.N4 | null
- **默认值**: null
- **描述**: 填充颜色
- **事件**: fillColorChanged

### showFill
- **类型**: boolean
- **默认值**: true
- **描述**: 是否显示填充
- **事件**: showFillChanged

### ground
- **类型**: boolean
- **默认值**: undefined
- **描述**: 是否贴地显示
- **事件**: groundChanged

### creating
- **类型**: boolean
- **默认值**: undefined
- **描述**: 是否正在进行交互式创建
- **事件**: creatingChanged

### allowPicking
- **类型**: boolean
- **默认值**: false (继承自基类)
- **描述**: 是否允许被拾取
- **事件**: finalAllowPickingChanged

## 方法

### setLbhsByPointsPicker()
- **返回值**: PointsPicker 的附加结果
- **描述**: 通过 app 级多点选取器交互式设置控制点，点击地球逐点追加，达到 maxPointsNum 上限自动重置。

### setLbhsByPointsEditor()
- **返回值**: PointsEditor 的附加结果
- **描述**: 通过 app 级多点编辑器交互式编辑已有点位（可拖拽调整）。

> 注：`create(channel?, parentContext?)` 方法已废弃，文档与示例代码中禁止使用。

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选) - 飞行选项
    - viewDistanceRatio: number - 视图距离比例，默认 1.0
    - duration: number - 飞行持续时间（秒），默认 0.5
    - viewDistance: number - 直接指定视图距离
- **返回值**: any
- **描述**: 将相机飞行到能够最佳观察椭圆标绘的位置。
- **示例**:
  ```javascript
  ellipse.flyTo({ viewDistanceRatio: 1.5, duration: 2.0 });
  ```

### getPolygonLbhs()
- **参数**: 无
- **返回值**: vmath.N3[] | null
- **描述**: 获取椭圆多边形边界的点位坐标数组。
- **示例**:
  ```javascript
  const points = ellipse.getPolygonLbhs();
  ```

## 特殊功能
- 交互式设置控制点：支持 `setLbhsByPointsPicker()` / `setLbhsByPointsEditor()` 方法进行三点交互式标绘
- 相机飞行：支持 `flyTo()` 方法定位视角
- 拾取：支持 `allowPicking` 属性控制拾取
- 多点标绘：基于内部 `CzmNPointsPlotting` 实现，需 3 个控制点

## 类型定义

```javascript
export namespace CzmPltEllipse {
  export type GeometryParams = {
    /**
     * 椭圆的中心点坐标（经度, 纬度, 高度）
     */
    xyz_center: vmath.N3;
    /**
     * X轴半径
     */
    radiusX: number;
    /**
     * Y轴半径
     */
    radiusY: number;
    /**
     * 旋转角度（度），由中心点到X轴端点的方位角决定
     */
    bearing: number;
  }
}
```

## 使用示例

### 基础创建与样式设置
```javascript
// 1. 创建对象
const { CzmPltEllipse } = czm_earth3d_2025.czm_earth3d_core;
const ellipse = g_czmApps[0].createObjFromClass(CzmPltEllipse);

// 2. 设置样式
ellipse.outlineColor = [0, 1, 0, 1];  // 绿色轮廓
ellipse.fillColor = [0, 1, 0, 0.5];   // 半透明绿色填充
ellipse.outlineWidth = 2;

// 3. 手动设置几何参数（中心点 + 半径 + 旋转角）
ellipse.geometryParams = {
    xyz_center: [116.39, 39.9, 0],
    radiusX: 1000,
    radiusY: 500,
    bearing: 45
};

// 4. 飞行定位
ellipse.flyTo();
```

### 交互式标绘
```javascript
const { CzmPltEllipse } = czm_earth3d_2025.czm_earth3d_core;
const ellipse = g_czmApps[0].createObjFromClass(CzmPltEllipse);
// 交互式设置控制点（或直接赋值 ellipse.lbhs = [[经,纬,高], ...]）：
// 等待用户在地图上点击三个点（中心点、长轴点、短轴点）
ellipse.setLbhsByPointsPicker();
console.log('标绘完成，点位：', ellipse.lbhs);
```

### 通过控制点创建
```javascript
const { CzmPltEllipse } = czm_earth3d_2025.czm_earth3d_core;
const ellipse = g_czmApps[0].createObjFromClass(CzmPltEllipse);
// 设置三个点：中心点、X轴点、Y轴点
ellipse.lbhs = [
    [116.39, 39.9, 0], // 中心点
    [116.40, 39.9, 0], // X轴点
    [116.39, 40.0, 0]  // Y轴点
];
```
