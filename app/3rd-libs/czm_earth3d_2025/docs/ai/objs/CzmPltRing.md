# CzmPltRing

## 概述
CzmPltRing 是圆环标绘对象类，继承自 CzmEarth3DObj。用于创建和管理圆环标绘对象，通过圆心、外圆半径点和内圆半径点定义几何形状，支持样式配置。适用于在3D地球表面绘制圆环区域、标记内外边界范围等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制对象是否可见
- **事件**: showChanged

### lbhs
- **类型**: [number, number, number][]
- **默认值**: undefined
- **描述**: 圆环的控制点数组（经度、纬度、高度），通常包含三个点：圆心、外圆半径点、内圆半径点
- **事件**: lbhsChanged

### geometryParams
- **类型**: CzmPltRing.GeometryParams | null
- **默认值**: null
- **描述**: 圆环几何参数，包含中心点坐标、外圆半径和内圆半径
- **事件**: geometryParamsChanged

### lbhComputedInfo
- **类型**: CzmPltRing.GeometryParams | null
- **默认值**: null
- **描述**: (已废弃) 请使用 geometryParams 属性
- **事件**: lbhComputedInfoChanged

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

### plottingConfig
- **类型**: Partial<CzmPlottingConfigType>
- **默认值**: undefined
- **描述**: (已废弃) 建议直接使用 outlineColor/fillColor/outlineWidth 等属性
- **事件**: plottingConfigChanged

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否处于交互式创建状态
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
  - options: CzmEarth3DObj.FlyToOptionsType (可选) - 飞行参数
    - options.viewDistanceRatio: number - 视图距离比例，默认 1.0
    - options.duration: number - 飞行持续时间(秒)，默认 0.5
    - options.viewDistance: number - 视图距离(优先级高于比例)
- **返回值**: any
- **描述**: 飞行相机到适合观察圆环的最佳视角
- **示例**:
  ```javascript
  ring.flyTo({ viewDistanceRatio: 1.5, duration: 2.0 });
  ```

### getPolygonLbhs()
- **参数**: 无
- **返回值**: number[][] | null
- **描述**: 获取圆环多边形的点位坐标数组
- **示例**:
  ```javascript
  const points = ring.getPolygonLbhs();
  ```

## 特殊功能
- 交互式设置控制点：支持 setLbhsByPointsPicker() / setLbhsByPointsEditor() 方法，通过三点确定圆环（圆心、外圆半径点、内圆半径点）
- 相机飞行：支持 flyTo() 方法，自动定位最佳视角
- 拾取：支持 allowPicking 属性，可响应拾取事件
- 多点标绘：基于 CzmNPointsPlotting 实现

## 类型定义
```javascript
export namespace CzmPltRing {
  export type GeometryParams = {
    /**
     * 圆环的中心点坐标（经度, 纬度, 高度）
     */
    xyz_center: vmath.N3,
    /**
     * 外圆半径
     */
    outerRadius: number,
    /**
     * 内圆半径
     */
    innerRadius: number,
  }
}
```

## 使用示例
```javascript
// 1. 创建对象
const { CzmPltRing } = czm_earth3d_2025.czm_earth3d_core;
const ring = g_czmApps[0].createObjFromClass(CzmPltRing);

// 2. 交互式设置控制点
ring.setLbhsByPointsPicker();

// 3. 手动设置点位 (圆心, 外圆半径点, 内圆半径点)
ring.lbhs = [[116.39, 39.9, 0], [116.49, 39.9, 0], [116.44, 39.9, 0]];

// 4. 设置样式
ring.fillColor = [0, 0, 1, 0.5]; // 半透明蓝色填充
ring.outlineColor = [0, 0, 1, 1]; // 蓝色边框
ring.outlineWidth = 2;

// 5. 飞行定位
ring.flyTo();

// 6. 销毁
app.destroyObj(ring);
```
