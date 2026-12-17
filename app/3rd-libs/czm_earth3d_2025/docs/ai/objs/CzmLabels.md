# CzmLabels

## 概述

CzmLabels是CzmEarth3DObj的派生类,用于在3D地球场景中创建和管理多个标签的集合。该类支持批量渲染和管理多个标签,适用于地名标注、数据标签等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制整个标签集合是否可见
- **事件**: showChanged

### labelPropsArray
- **类型**: CzmLabels.LabelPropsType[]
- **默认值**: []
- **描述**: 标签属性数组,包含所有标签的属性信息。每个元素定义了单个标签的位置、样式等属性
- **事件**: labelPropsArrayChanged

### boundsInfo
- **类型**: BoundsInfo
- **默认值**: 根据labelPropsArray自动计算
- **描述**: 标签集合的边界信息,包括包围盒的最小和最大坐标。用于计算地理范围、执行flyTo操作等
- **事件**: boundsInfoChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number - 视距比例,默认为1.0
    - duration: number - 飞行持续时间(秒),默认为2.0
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<any> | null
- **描述**: 控制相机飞行到标签集合的最佳观察位置。如果标签集合为空或边界信息不可用,则不会执行飞行操作

## 特殊功能
- 相机飞行: 支持flyTo()方法
- 拾取: 支持标签拾取功能,可通过静态方法getPickedLabelsIndex获取拾取标签索引

## 类型定义

```javascript
export namespace CzmLabels {
  export type LabelPropsType = CzmLabelsPrimitive.LabelPropsType
}
```

LabelPropsType包含以下字段:
- lbh: [number, number, number] - 标签坐标 [经度, 纬度, 高度]
- text: string - 标签文本内容
- font: string (可选) - 标签字体样式
- fillColor: [number, number, number, number] (可选) - 标签填充颜色(RGBA)
- outlineColor: [number, number, number, number] (可选) - 标签边框颜色(RGBA)
- outlineWidth: number (可选) - 标签边框宽度
- horizontalOrigin: Cesium.HorizontalOrigin (可选) - 水平对齐方式
- verticalOrigin: Cesium.VerticalOrigin (可选) - 垂直对齐方式
- pixelOffset: [number, number] (可选) - 像素偏移量
- scale: number (可选) - 标签缩放比例
- rotation: number (可选) - 标签旋转角度
- scaleByDistance: vmath.N4 (可选) - 根据相机距离缩放大小
- translucencyByDistance: vmath.N4 (可选) - 根据相机距离调整透明度
- distanceDisplayCondition: vmath.N2 (可选) - 控制可见距离范围
- disableDepthTestDistance: number (可选) - 禁用深度测试的距离
- splitDirection: Cesium.SplitDirection (可选) - 分屏显示方向
- backgroundColor: [number, number, number, number] (可选) - 背景颜色
- showBackground: boolean (可选) - 是否显示背景

## 使用示例

```javascript
// 创建标签集合对象
const { CzmLabels } = czm_earth3d_2025.czm_earth3d_core;
const labels = g_czmApps[0].createObjFromClass(CzmLabels);

// 设置标签集合
labels.labelPropsArray = [
  {
    lbh: [116.404, 39.915, 0],  // 北京
    text: "北京",
    font: "20px Arial",
    fillColor: [1, 0, 0, 1],        // 红色文本
    outlineColor: [0, 0, 0, 1],     // 黑色边框
    outlineWidth: 2,
    showBackground: true,
    backgroundColor: [1, 1, 1, 0.8]
  },
  {
    lbh: [121.474, 31.230, 0],  // 上海
    text: "上海",
    font: "18px sans-serif",
    fillColor: [0, 1, 0, 1],        // 绿色文本
    outlineColor: [0, 0, 0, 1],     // 黑色边框
    outlineWidth: 1
  }
];

// 飞行到标签集合视角
labels.flyTo();

// 控制标签集合可见性
labels.show = false;  // 隐藏所有标签
labels.show = true;   // 显示所有标签

// 监听标签集合变化
const unwatchLabels = labels.labelPropsArrayChanged.disposableOn((newArray) => {
  console.log('标签集合已更新:', newArray.length, '个标签');
});
// 不再需要监听时调用: unwatchLabels();
```
