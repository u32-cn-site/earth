# CzmCustomLabel

## 概述
CzmCustomLabel 是3D地球场景中的自定义HTML标签对象，用于在指定位置显示富文本、图片或自定义HTML内容，支持样式自定义、视距控制、拖拽交互和事件通信。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制标签是否可见
- **事件**: showChanged

### zIndex
- **类型**: number
- **默认值**: 0
- **描述**: 标签层级，值越大显示越靠前
- **事件**: zIndexChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: 标签位置 [经度, 纬度, 高度]，单位为度、度、米
- **事件**: lbhChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式（NONE:绝对高度, CLAMP_TO_GROUND:贴地, CLAMP_TO_TOPOGRAPHY:贴地形, RELATIVE_TO_GROUND:相对地面）
- **事件**: heightReferenceChanged

### viewDistanceRange
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 视距范围 [最小距离, 最大距离]，单位为米，null表示不限制
- **事件**: viewDistanceRangeChanged

### labelStyle
- **类型**: CzmCustomLabel.LabelStyleType | null
- **默认值**: null
- **描述**: 标签样式配置，包括偏移、连线、文本、字体、颜色等
- **事件**: labelStyleChanged

### draggable
- **类型**: boolean
- **默认值**: false
- **描述**: 是否可拖拽
- **事件**: draggableChanged

### contentDivConfig
- **类型**: CzmCustomLabel.LabelContentDivConfigType | null
- **默认值**: null
- **描述**: 内容div配置，包含create、update、destroy三个回调函数
- **事件**: contentDivConfigChanged

### creating
- **类型**: boolean
- **描述**: 是否正在交互式创建
- **事件**: creatingChanged

### eventFromInner
- **类型**: Event<any[]>
- **描述**: 来自标签内部的事件，外部只能监听不能emit

## 方法

### emitEventToInner(...args)
- **参数**:
  - args: any[] - 事件参数
- **描述**: 发送事件给标签内部，外部通过此方法发送消息

### containsPoint(position, options?)
- **参数**:
  - position: [number, number, number] - 三维坐标点 [经度, 纬度, 高度]
  - options: CzmPointPickOptionsType (可选) - 点拾取选项
- **返回值**: boolean
- **描述**: 判断点是否在标签内

### containedByPolygon(latLngs, options?)
- **参数**:
  - latLngs: [number, number][] - 多边形顶点数组
  - options: CzmPolygonPickOptionsType (可选) - 多边形拾取选项
- **返回值**: boolean
- **描述**: 判断标签是否在多边形内

### containsScreenPoint(screenPoint, tolerance?)
- **参数**:
  - screenPoint: [number, number] - 屏幕坐标点 [x, y]
  - tolerance: [number, number] (可选) - 允许的误差范围
- **返回值**: boolean
- **描述**: 判断屏幕点是否在标签内

### flyTo(options?)
- **参数**:
  - options: CzmEarth3DObj.FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到标签的最佳观察位置

### forceUpdate(immediate?)
- **参数**:
  - immediate: boolean (默认: false) - 是否立即更新
- **描述**: 强制更新标签位置

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建通道标识符
  - parentContext: WorkRunningContext<any> (可选) - 父级运行上下文
- **返回值**: Promise<any>
- **描述**: 交互式创建标签，用户点击地球表面确定位置

### manager
- **返回值**: CzmCustomLabelsManager
- **描述**: 获取标签管理器（静态方法 getManager(app)）

## 特殊功能
- 交互式创建：支持 create() 方法
- 相机飞行：支持 flyTo() 方法
- 拾取检测：支持点、多边形、屏幕点拾取
- 拖拽交互：支持可拖拽标签
- 视距控制：支持视距范围控制
- 事件通信：支持双向事件通信
- 自定义内容：支持自定义HTML内容

## 类型定义

```javascript
export namespace CzmCustomLabel {
  export type LabelStyleType = {
    offset?: [number, number];
    lineWidth?: number;
    lineColor?: string;
    showLine?: boolean;
    text?: string;
    origin?: [number, number, number, number];
    fontFamily?: string;
    fontSize?: number;
    color?: string;
    backgroundColor?: string;
    borderRadius?: [number, number, number, number];
    pointerEvents?: string;
    [key: string]: any;
  }

  export type LabelContentDivConfigType = {
    create: (label: CzmCustomLabel) => HTMLDivElement | null;
    update: (label: CzmCustomLabel, contentDiv: HTMLDivElement) => void;
    destroy: (label: CzmCustomLabel, contentDiv: HTMLDivElement) => void;
  }
}
```

## 预设

该对象支持预设配置，通过 `CzmCustomLabel.presets` 访问预设选项。

## 使用示例

```javascript
// 创建标签对象
const { CzmCustomLabel } = czm_earth3d_2025.czm_earth3d_core;
const label = g_czmApps[0].createObjFromClass(CzmCustomLabel);

// 设置标签位置
label.lbh = [116.404, 39.915, 100];

// 设置标签样式
label.labelStyle = {
  offset: [30, -200],
  showLine: true,
  lineWidth: 2,
  lineColor: 'rgba(0, 0, 0, 0.6)',
  text: '北京天安门',
  fontSize: 16,
  color: 'white',
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  borderRadius: [4, 4, 4, 0]
};

// 设置视距范围
label.viewDistanceRange = [100, 10000];

// 启用拖拽
label.draggable = true;

// 监听内部事件
label.eventFromInner.on((...args) => {
  console.log('标签内部事件:', args);
});

// 发送事件给标签
label.emitEventToInner('hideDescription');

// 监听双击事件
label.dbClickEvent.disposableOn((mouseEvent) => {
  console.log('标签被双击', mouseEvent);
});

// 自定义内容div
let preElement;
label.contentDivConfig = {
  create: (label) => {
    const contentDiv = document.createElement('div');
    contentDiv.style.padding = '4px 8px';
    contentDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    contentDiv.style.color = 'white';
    
    preElement = document.createElement('pre');
    preElement.style.margin = '0';
    contentDiv.appendChild(preElement);
    
    return contentDiv;
  },
  update: (label, contentDiv) => {
    const style = label.labelStyle;
    preElement.textContent = style?.text || '未设置文本';
  },
  destroy: (label, contentDiv) => {
    if (contentDiv.contains(preElement)) {
      contentDiv.removeChild(preElement);
    }
  }
};

// 拾取检测
const isInside = label.containsPoint([116.404, 39.915, 100]);
console.log('点是否在标签内:', isInside);

const polygon = [[116.403, 39.914], [116.403, 39.916], [116.405, 39.916], [116.405, 39.914]];
const isInsidePolygon = label.containedByPolygon(polygon);
console.log('标签是否在多边形内:', isInsidePolygon);

// 飞行到标签位置
await label.flyTo();

// 交互式创建
const { CzmCustomLabel } = czm_earth3d_2025.czm_earth3d_core;
const label2 = g_czmApps[0].createObjFromClass(CzmCustomLabel);
await label2.create();
console.log('标签创建成功，位置:', label2.lbh);
```
