# CzmPltArc

## 概述
CzmPltArc 是圆弧标绘对象类，继承自 CzmEarth3DObj。用于创建和管理圆弧标绘对象，支持交互式三点创建（起点、终点、控制点）及样式配置。适用于在3D地球上绘制圆弧路径、扇形区域或进行圆弧相关的空间分析。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **描述**: 圆弧的点位数组 [经度, 纬度, 高度]，通常包含起点、终点和控制点
- **事件**: lbhsChanged

### geometryParams
- **类型**: CzmPltArc.GeometryParams | null
- **描述**: 圆弧的几何参数（中心点坐标、半径、起止方位角），推荐使用该属性替代 lbhComputedInfo
- **事件**: geometryParamsChanged

### lbhComputedInfo
- **类型**: CzmPltArc.GeometryParams | null
- **描述**: (已废弃) 圆弧的几何参数，请使用 geometryParams 属性
- **事件**: lbhComputedInfoChanged

### lineColor
- **类型**: vmath.N4 | null
- **描述**: 线条颜色 [r, g, b, a]
- **事件**: lineColorChanged

### lineWidth
- **类型**: number
- **默认值**: 1
- **描述**: 线条宽度
- **事件**: lineWidthChanged

### ground
- **类型**: boolean
- **描述**: 是否贴地显示
- **事件**: groundChanged

### plottingConfig
- **类型**: Partial<CzmPlottingConfigType>
- **描述**: (已废弃) 标绘样式配置，建议直接使用 color/lineWidth 属性
- **事件**: plottingConfigChanged

### creating
- **类型**: boolean
- **默认值**: false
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
  - options: CzmEarth3DObj.FlyToOptionsType (可选) - 飞行选项 (包含 viewDistanceRatio, duration, viewDistance)
- **返回值**: any
- **描述**: 飞行到圆弧标绘对象的最佳视角
- **示例**:
  ```javascript
  arc.flyTo({ viewDistanceRatio: 1.5, duration: 2.0 });
  ```

## 特殊功能
- 交互式设置控制点：支持 setLbhsByPointsPicker() / setLbhsByPointsEditor() 方法
- 相机飞行：支持 flyTo() 方法
- 拾取：支持 allowPicking 属性
- 多点标绘：支持 CzmNPointsPlotting

## 类型定义

```javascript
export namespace CzmPltArc {
  export type GeometryParams = {
    /**
     * 圆弧的中心点坐标、半径和起始/结束角度
     */
    xyz_center: vmath.N3;
    radius: number;
    bearing0: number;
    bearing1: number;
  }
}
```

## 使用示例

```javascript
// 1. 创建对象并交互式设置控制点
const { CzmPltArc } = czm_earth3d_2025.czm_earth3d_core;
const arc = g_czmApps[0].createObjFromClass(CzmPltArc);
arc.setLbhsByPointsPicker(); // 用户点击3个点

// 2. 手动设置点位
arc.lbhs = [[116.39, 39.9, 0], [116.49, 39.95, 0], [116.44, 40.0, 0]];

// 3. 设置样式
arc.lineColor = [1, 0, 0, 1]; // 红色
arc.lineWidth = 3;
arc.ground = true;

// 4. 通过几何参数设置
arc.geometryParams = {
    xyz_center: [116.44, 39.95, 0],
    radius: 1000,
    bearing0: 0,
    bearing1: 90
};

// 5. 飞行定位
arc.flyTo();
```
