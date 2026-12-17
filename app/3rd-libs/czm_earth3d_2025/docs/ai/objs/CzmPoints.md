# CzmPoints

## 概述

CzmPoints是CzmEarth3DObj的派生类,用于在3D地球场景中创建和管理多个点的集合。该类支持批量渲染和管理多个点,适用于显示大量点数据,如热力图、散点图、标记点等场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制整个点集合是否可见
- **事件**: showChanged

### pointPropsArray
- **类型**: CzmPoints.PointPropsType[]
- **默认值**: []
- **描述**: 点属性数组,包含所有点的属性信息。每个元素是一个PointPropsType对象,定义了单个点的位置、样式等属性
- **事件**: pointPropsArrayChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式,控制点如何贴合地形或海面
- **事件**: heightReferenceChanged

### clampedPointPropsArray
- **类型**: ClampedLbhStructType[] (只读)
- **默认值**: []
- **描述**: 贴地后的点属性数组,经过高度参考处理后的点属性数组。当heightReference设置为CLAMP_TO_GROUND或CLAMP_TO_TOPOGRAPHY时,系统会自动计算点在地形上的实际高度
- **事件**: clampedPointPropsArrayChanged

### boundsInfo
- **类型**: BoundsInfo
- **默认值**: 根据pointPropsArray自动计算
- **描述**: 点集合的边界信息,包括包围盒的最小和最大坐标。用于计算地理范围、执行flyTo操作等
- **事件**: boundsInfoChanged

### creating
- **类型**: boolean
- **默认值**: false
- **描述**: 是否正在进行交互式创建
- **事件**: creatingChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1.0) - 视图距离比例
    - duration: number (默认: 2.0) - 飞行持续时间(秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<any> | null
- **描述**: 控制相机飞行到点集合的最佳观察位置。如果点集合为空或边界信息不可用,则不会执行飞行操作

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符,用于区分不同的创建流程
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文,用于管理创建流程的生命周期
- **返回值**: Promise<any>
- **描述**: 启动交互式多点创建流程,用户点击多个点确定位置。每次点击都会在场景中添加一个新的点

## 特殊功能
- 交互式创建: 支持create()方法进行多点交互式创建
- 相机飞行: 支持flyTo()方法
- 拾取: 支持点拾取功能,可通过静态方法getPickedPointsIndex获取拾取点索引
- 高度参考: 支持贴地、贴海、相对地面等多种高度参考模式
- 批量渲染: 支持批量渲染多个点,提高渲染性能

## 类型定义

```javascript
export namespace CzmPoints {
  export type PointPropsType = CzmPointsPrimitive.PointPropsType
}
```

PointPropsType包含以下字段:
- lbh: [number, number, number] - 点的坐标 [经度, 纬度, 高度]
- pixelSize: number (可选) - 点的像素大小
- color: [number, number, number, number] (可选) - 点的颜色(RGBA)
- outlineColor: [number, number, number, number] (可选) - 点边框的颜色(RGBA)
- outlineWidth: number (可选) - 点边框的宽度
- show: boolean (可选) - 单个点是否可见
- scaleByDistance: vmath.N4 (可选) - 根据相机距离缩放点的大小
- translucencyByDistance: vmath.N4 (可选) - 根据相机距离调整透明度
- distanceDisplayCondition: vmath.N2 (可选) - 控制点在特定距离范围内的可见性
- disableDepthTestDistance: number (可选) - 禁用深度测试的距离
- splitDirection: Cesium.SplitDirection (可选) - 分屏显示方向

## 使用示例

```javascript
// 创建点集合对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量，可以通过czm_earth3d_2025.czm_earth3d_core.CzmPoints获取到CzmPoints类
const { CzmPoints } = czm_earth3d_2025.czm_earth3d_core;
const points = g_czmApps[0].createObjFromClass(CzmPoints);

// 设置点集合
points.pointPropsArray = [
  {
    lbh: [116.404, 39.915, 0],  // 北京
    pixelSize: 8,
    color: [1, 0, 0, 1],        // 红色
    outlineColor: [0, 0, 0, 1],  // 黑色边框
    outlineWidth: 1,
    scaleByDistance: [150.0, 2.0, 15000000.0, 0.5]  // 根据距离缩放
  },
  {
    lbh: [121.474, 31.230, 0],  // 上海
    pixelSize: 10,
    color: [0, 1, 0, 1],        // 绿色
    outlineColor: [0, 0, 0, 1],  // 黑色边框
    outlineWidth: 2,
    distanceDisplayCondition: [100.0, 1000000.0]  // 可见距离范围
  }
];

// 设置高度参考模式为贴地
points.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND;

// 飞行到点集合视角
points.flyTo();

// 自定义飞行参数
points.flyTo({
  viewDistanceRatio: 1.5,  // 增加观察距离
  duration: 3.0            // 延长飞行时间
});

// 直接指定观察距离
points.flyTo({
  viewDistance: 5000       // 距离目标5000米
});

// 控制点集合可见性
points.show = false;  // 隐藏所有点
points.show = true;   // 显示所有点

// 监听点集合变化
const unwatchPoints = points.pointPropsArrayChanged.disposableOn((newArray) => {
  console.log('点集合已更新:', newArray.length, '个点');
});
// 不再需要监听时调用: unwatchPoints();

// 交互式创建点
try {
  await points.create();
  console.log('点集合创建成功');
  // 设置点集合样式
  points.pointPropsArray = points.pointPropsArray.map(point => ({
    ...point,
    pixelSize: 10,
    color: [1.0, 0.0, 0.0, 1.0], // 红色
    outlineColor: [1.0, 1.0, 1.0, 1.0], // 白色轮廓
    outlineWidth: 2
  }));
} catch (error) {
  console.log('用户取消了点集合创建');
}

// 指定channel的用法:在多个创建操作中区分
const { CzmPoints } = czm_earth3d_2025.czm_earth3d_core;
const points1 = g_czmApps[0].createObjFromClass(CzmPoints);
const { CzmPoints } = czm_earth3d_2025.czm_earth3d_core;
const points2 = g_czmApps[0].createObjFromClass(CzmPoints);

// 使用不同的channel同时启动两个创建流程
points1.create('points_channel_1');
points2.create('points_channel_2');

// 在特定业务上下文中使用
const businessContext = new WorkRunningContext('points_analysis');
const { CzmPoints } = czm_earth3d_2025.czm_earth3d_core;
const points3 = g_czmApps[0].createObjFromClass(CzmPoints);

// 在业务上下文中创建点集合
points3.create(undefined, businessContext)
  .then(result => {
    // 点集合创建完成,继续业务流程
    businessContext.complete();
  })
  .catch(error => {
    // 点集合创建失败或被取消
    businessContext.cancel();
  });
```
