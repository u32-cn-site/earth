# CzmPltRectangle

## 概述
CzmPltRectangle 是矩形标绘对象类，继承自 CzmEarth3DObj。用于创建和管理矩形标绘对象，通过两个对角点定义几何形状，支持样式配置。适用于在3D地球表面绘制矩形区域、标记特定边界范围等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: 无 (由内部 plotting 管理)
- **描述**: 矩形的两个对角点坐标数组 [经度, 纬度, 高度]
- **事件**: lbhsChanged

### geometryParams
- **类型**: CzmPltRectangle.GeometryParams | null
- **默认值**: null
- **描述**: 几何参数，包含矩形边界 xyzs_bounds，替代 lbhComputedInfo
- **事件**: geometryParamsChanged

### outlineColor
- **类型**: vmath.N4 | null
- **默认值**: null
- **描述**: 轮廓线颜色 (RGBA)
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
- **描述**: 填充颜色 (RGBA)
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
- **默认值**: false
- **描述**: 是否正在进行交互式创建
- **事件**: creatingChanged

### plottingConfig
- **类型**: Partial<CzmPlottingConfigType>
- **默认值**: 无
- **描述**: (已废弃) 标绘样式配置，建议使用 outlineColor/fillColor 等独立属性
- **事件**: plottingConfigChanged

### lbhComputedInfo
- **类型**: CzmPltRectangle.GeometryParams | null
- **默认值**: null
- **描述**: (已废弃) 请使用 geometryParams
- **事件**: lbhComputedInfoChanged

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
  - options: CzmEarth3DObj.FlyToOptionsType (可选) - 飞行参数 (viewDistanceRatio, duration, viewDistance)
- **返回值**: any
- **描述**: 飞行到矩形标绘对象的最佳视角
- **示例**:
  ```javascript
  rectangle.flyTo({ duration: 2.0, viewDistanceRatio: 1.5 });
  ```

### getPolygonLbhs()
- **参数**: 无
- **返回值**: [number, number, number][] | null
- **描述**: 获取计算后的矩形多边形闭合点位数据
- **示例**:
  ```javascript
  const points = rectangle.getPolygonLbhs();
  ```

## 特殊功能
- 交互式设置控制点：支持 setLbhsByPointsPicker() / setLbhsByPointsEditor() 方法
- 相机飞行：支持 flyTo() 方法
- 拾取：支持 allowPicking 属性 (继承自基类，内部关联)
- 多点标绘：基于 CzmNPointsPlotting 实现

## 类型定义
```javascript
export namespace CzmPltRectangle {
  export type GeometryParams = {
    /**
     * 矩形的4个角点经纬度坐标（西南、东北）
     * 例如：[[116.39, 39.9, 0], [120.39, 42.9, 0]]
     */
    xyzs_bounds: [vmath.N3, vmath.N3];
  }
}
```

## 使用示例

```javascript
// 创建矩形标绘对象
const { CzmPltRectangle } = czm_earth3d_2025.czm_earth3d_core;
const rectangle = g_czmApps[0].createObjFromClass(CzmPltRectangle);

// 交互式设置控制点（需要2个点：矩形的两个对角点），或直接赋值 rectangle.lbhs = [[经,纬,高], ...]
rectangle.setLbhsByPointsPicker()

// 手动设置两点
rectangle.lbhs = [[116.39, 39.9, 0], [120.39, 42.9, 0]]

// 设置标绘样式
rectangle.fillColor = [1, 1, 0, 0.5]; // 半透明黄色填充
rectangle.outlineColor = [1, 1, 0, 1]; // 黄色线条

// 飞行到矩形位置
rectangle.flyTo()

// 销毁对象
app.destroyObj(rectangle)
```
