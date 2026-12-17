# CzmImageLabel

## 概述
CzmImageLabel 是继承自 CzmEarth3DObj 的图像标签对象类，用于在 3D 地球场景中创建和管理图像标签。支持自定义图像、位置、样式等属性，提供拖拽、缩放等交互操作。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制图像标签是否可见
- **事件**: showChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 图像标签的层级顺序
- **事件**: zIndexChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 图像标签的位置 [经度, 纬度, 高度]，单位：度、度、米
- **事件**: lbhChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考类型
- **事件**: heightReferenceChanged

### viewDistanceRange
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 可视距离范围 [最小距离, 最大距离]，单位为米。在此范围内标签才可见
- **事件**: viewDistanceRangeChanged

### svgStrokeWidth
- **类型**: number | null
- **默认值**: null
- **描述**: SVG 描边宽度
- **事件**: svgStrokeWidthChanged

### options
- **类型**: CzmImageLabelOptionsType | null
- **默认值**: null
- **描述**: 图像标签配置选项
- **事件**: optionsChanged

### draggable
- **类型**: boolean
- **默认值**: false
- **描述**: 是否可拖拽
- **事件**: draggableChanged

### resizable
- **类型**: boolean
- **默认值**: false
- **描述**: 是否可调整大小
- **事件**: resizableChanged

### impl
- **类型**: CzmImageLabelImpl
- **描述**: 图像标签实现类实例
- **事件**: 无

### manager
- **类型**: CzmImageLabelsManager
- **描述**: 图像标签管理器
- **事件**: 无

### creating
- **类型**: boolean
- **描述**: 是否正在创建
- **事件**: creatingChanged

### defaults
- **类型**: Object
- **默认值**:
  ```javascript
  {
    labelStyle: {
      offset: [0, 0],
      showLine: false,
      lineWidth: 1,
      lineColor: 'rgba(0, 0, 0, 0.6)',
      origin: [0.5, 0.5, 0, 0],
      imageSrc: '${CzmEarth3DAssets}/images/icons/1.png',
      imageSize: [32, 32],
      imageRotate: 0,
      color: '',
    }
  }
  ```
- **描述**: 默认标签样式配置
- **事件**: 无

## 类型定义

### CzmImageLabelOptionsType
```javascript
export type CzmImageLabelOptionsType = {
    offset?: [number, number];
    lineWidth?: number;
    lineColor?: string;
    showLine?: boolean;
    imageSrc?: string;
    imageSize?: [number, number];
    imageRotate?: number;
    origin?: [number, number, number, number];
    color?: string;
}
```

## 方法

### containsPoint(position, options?)
- **参数**:
  - position: [number, number, number] - 要检测的 3D 坐标点 [经度, 纬度, 高度]
  - options?: CzmPointPickOptionsType - 点选配置选项
    - tolerance?: number - 容差值（像素），默认为 3
- **返回值**: boolean
- **描述**: 判断指定的 3D 坐标点是否位于图像标签的可点击范围内
- **示例**:
  ```javascript
  const point = [116.3912, 39.9074, 100];
  const isInside = imageLabel.containsPoint(point);

  // 使用自定义容差值
  const isInsideWithTolerance = imageLabel.containsPoint(point, { tolerance: 5 });
  ```

### containedByPolygon(lngLats, options?)
- **参数**:
  - lngLats: [number, number][] - 多边形顶点坐标数组 [[经度, 纬度], ...]
  - options?: CzmPolygonPickOptionsType - 多边形选择配置选项
- **返回值**: boolean
- **描述**: 判断图像标签是否位于指定的多边形区域内
- **示例**:
  ```javascript
  const polygon = [
    [116.3801, 39.9239],
    [116.4023, 39.9239],
    [116.4023, 39.8968],
    [116.3801, 39.8968]
  ];
  const isContained = imageLabel.containedByPolygon(polygon);
  ```

### flyTo(options?)
- **参数**:
  - options?: CzmEarth3DObj.FlyToOptionsType
    - viewDistanceRatio?: number - 视距比例，默认为 1.0
    - duration?: number - 飞行持续时间（毫秒），默认为 500
    - viewDistance?: number - 固定视距（米）
- **返回值**: Promise<void>
- **描述**: 控制相机飞行到图像标签的位置
- **示例**:
  ```javascript
  await imageLabel.flyTo();

  // 自定义选项
  await imageLabel.flyTo({
    viewDistanceRatio: 1.5,
    duration: 3000
  });

  // 固定视距
  await imageLabel.flyTo({
    viewDistance: 1000
  });
  ```

### create(channel?, parentContext?)
- **参数**:
  - channel?: string - 创建通道标识符，用于区分不同的创建流程
  - parentContext?: WorkRunningContext<any> - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 启动交互式图像标签创建流程，用户点击地图确定标签位置
- **示例**:
  ```javascript
  const { CzmImageLabel } = czm_earth3d_2025.czm_earth3d_core;
  const imageLabel = g_czmApps[0].createObjFromClass(CzmImageLabel);
  try {
    await imageLabel.create();
    imageLabel.options = {
      imageSrc: 'path/to/image.png',
      imageSize: [100, 100],
      offset: [0, 0]
    };
  } catch (error) {
    console.log('用户取消了图像标签创建');
  }
  ```

## 特殊功能
- 交互式创建：支持 create() 方法，用户点击地图确定位置
- 相机飞行：支持 flyTo() 方法
- 拖拽和调整大小：支持 draggable 和 resizable 属性
- 点选和多边形包含：支持 containsPoint() 和 containedByPolygon() 方法
- 视距范围控制：支持 viewDistanceRange 属性控制标签在不同距离下的可见性

## 使用示例

### 基本使用
```javascript
// 创建图像标签
const { CzmImageLabel } = czm_earth3d_2025.czm_earth3d_core;
const imageLabel = g_czmApps[0].createObjFromClass(CzmImageLabel);

// 设置标签位置
imageLabel.lbh = [116.4074, 39.9042, 200]; // 北京故宫位置

// 设置图像选项
imageLabel.options = {
  imageSrc: "${CzmEarth3DAssets}/images/icons/0.png",
  offset: [0, 0],
  origin: [0.5, 0.5, 0, 0], // 中心点为原点
  imageRotate: 0,
  imageSize: [100, 100],
};

imageLabel.scaleByDistance = [10000, 1, 10000000, 0.2]
```

### 交互式创建
```javascript
const { CzmImageLabel } = czm_earth3d_2025.czm_earth3d_core;
const imageLabel = g_czmApps[0].createObjFromClass(CzmImageLabel);
await imageLabel.create('image-label-channel');
console.log('标签创建成功，位置：', imageLabel.lbh);
```

### 启用拖拽和调整大小
```javascript
imageLabel.draggable = true;
imageLabel.resizable = true;
```

### 设置视距范围
```javascript
// 只在 100 米到 1000 米距离内可见
imageLabel.viewDistanceRange = [100, 1000];
```

### 相机飞行到标签
```javascript
await imageLabel.flyTo({
  viewDistanceRatio: 1.5,
  duration: 2000
});
```
