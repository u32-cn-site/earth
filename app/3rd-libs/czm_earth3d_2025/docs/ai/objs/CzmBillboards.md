# CzmBillboards

## 概述
CzmBillboards 是3D地球场景中的广告牌集合对象，用于批量渲染和管理多个广告牌，支持统一的高度参考模式和高效的批量渲染性能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制整个广告牌集合是否可见
- **事件**: showChanged

### billboardPropsArray
- **类型**: CzmBillboards.BillboardPropsType[]
- **默认值**: []
- **描述**: 广告牌属性数组，包含所有广告牌的位置和样式信息
- **事件**: billboardPropsArrayChanged

### clampedBillboardPropsArray
- **类型**: ClampedLbhStructType[]
- **默认值**: []
- **描述**: 贴地后的广告牌属性数组（只读）
- **事件**: clampedBillboardPropsArrayChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式（NONE:绝对高度, CLAMP_TO_GROUND:贴地, CLAMP_TO_TOPOGRAPHY:贴地形, RELATIVE_TO_GROUND:相对地面）
- **事件**: heightReferenceChanged

### boundsInfo
- **类型**: BoundsInfo
- **描述**: 广告牌集合的边界信息
- **事件**: boundsInfoChanged

### creating
- **类型**: boolean
- **描述**: 是否正在交互式创建广告牌
- **事件**: creatingChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到广告牌集合的最佳观察位置

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式多点创建广告牌，用户点击多个点确定位置

### getPickedBillboardsIndex(pickedObj)
- **参数**:
  - pickedObj: CzmEarth3DPickedObj - 被拾取的对象
- **返回值**: number
- **描述**: 获取拾取广告牌在集合中的索引（静态方法）

## 特殊功能
- 交互式创建：支持多点创建
- 相机飞行：支持 flyTo() 方法
- 拾取：支持单个广告牌拾取
- 高度参考：支持统一的高度参考模式
- 批量渲染：支持高效的批量渲染

## 类型定义

```javascript
export namespace CzmBillboards {
  export type BillboardPropsType = {
    lbh: [number, number, number];
    image?: string;
    scale?: number;
    color?: [number, number, number, number];
    pixelOffset?: [number, number];
    rotation?: number;
    horizontalOrigin?: number;
    verticalOrigin?: number;
    width?: number;
    height?: number;
    scaleByDistance?: [number, number, number, number];
    translucencyByDistance?: [number, number, number, number];
    distanceDisplayCondition?: [number, number];
    disableDepthTestDistance?: number;
    // ... 其他属性
  }
}
```

## 使用示例

```javascript
// 创建广告牌集合对象
// g_czmApps[0]是全局变量，随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量，可以通过czm_earth3d_2025.czm_earth3d_core.CzmBillboards获取到CzmBillboards类
const { CzmBillboards } = czm_earth3d_2025.czm_earth3d_core;
const billboards = g_czmApps[0].createObjFromClass(CzmBillboards);

// 设置广告牌集合
billboards.billboardPropsArray = [
  {
    lbh: [116.404, 39.915, 0],
    image: 'path/to/icon.png',
    scale: 1.5,
    color: [1, 0, 0, 1],
    pixelOffset: [0, -20]
  },
  {
    lbh: [121.474, 31.230, 0],
    image: 'path/to/icon.png',
    scale: 2.0,
    color: [0, 1, 0, 1],
    distanceDisplayCondition: [100.0, 1000000.0]
  }
];

// 设置高度参考模式为贴地
billboards.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND;

// 飞行到广告牌集合视角
await billboards.flyTo();

// 交互式创建广告牌
const { CzmBillboards } = czm_earth3d_2025.czm_earth3d_core;
const billboards2 = g_czmApps[0].createObjFromClass(CzmBillboards);
try {
  await billboards2.create();
  console.log('广告牌集合创建成功');
  // 设置广告牌样式
  billboards2.billboardPropsArray = billboards2.billboardPropsArray.map(billboard => ({
    ...billboard,
    scale: 1.5,
    color: [1.0, 0.0, 0.0, 1.0]
  }));
} catch (error) {
  console.log('用户取消了创建');
}

// 获取拾取的广告牌索引
const index = czm_earth3d_2025.czm_earth3d_core.CzmBillboards.getPickedBillboardsIndex(pickedObj);
```
