# CzmEChartsOverlay

## 概述
CzmEChartsOverlay 是3D地球场景中的ECharts图表覆盖层对象，继承自 CzmEarth3DObj。用于在3D地球场景的固定位置（屏幕底部中央）创建和管理ECharts图表覆盖层。该覆盖层不位于地球表面，而是作为屏幕固定元素显示，适用于需要在3D场景上叠加图表数据的场景。

**主要特性**：
- 在屏幕底部中央显示ECharts图表
- 支持自定义ECharts图表配置
- 支持通过CSS自定义容器样式
- 自动管理ECharts实例生命周期
- 自动加载ECharts库

**注意**：该覆盖层不位于地球表面，无法使用 flyTo() 方法飞行，也不支持交互式创建。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制覆盖层是否可见
- **事件**: showChanged

### echartsOption
- **类型**: CzmEChartsOverlay.EchartsOptionType | null
- **默认值**: null
- **描述**: ECharts图表配置选项，可以是任何ECharts支持的配置对象。设置为null时不显示图表
- **事件**: echartsOptionChanged

### echartsDiv
- **类型**: EChartsDiv
- **描述**: 获取ECharts容器对象，包含 container 和 chartsDiv 两个属性，可用于自定义CSS样式。container 是最外层Div，chartsDiv 是ECharts实例的div
- **访问**: get echartsDiv()

### impl
- **类型**: CzmEChartsOverlayImpl
- **描述**: 覆盖层实现对象，包含覆盖层的渲染和交互逻辑
- **访问**: get impl()

## 默认样式

### container 默认样式
```javascript
position: 'absolute'
left: '50%'
bottom: '20px'
transform: 'translateX(-50%)'
width: '80%'
height: '300px'
pointerEvents: 'auto'
boxSizing: 'border-box'
```

### chartsDiv 默认样式
```javascript
width: '100%'
height: '100%'
backgroundColor: 'rgba(255, 255, 255, 0.9)'
borderRadius: '8px'
boxShadow: '0 2px 12px rgba(0, 0, 0, 0.15)'
padding: '10px'
boxSizing: 'border-box'
```

## 方法

### flyTo(options?)
- **参数**: options: CzmEarth3DObj.FlyToOptionsType (可选)
- **返回值**: null
- **描述**: 该方法被禁用。覆盖层不在地球表面上，无法飞行到覆盖层位置

## 特殊功能
- 自动加载ECharts库：对象会自动检测并加载ECharts库
- 生命周期管理：自动管理ECharts实例的创建、更新和销毁
- 样式自定义：通过 echartsDiv 可访问底层DOM元素进行样式自定义

## 类型定义

```javascript
export namespace CzmEChartsOverlay {
    export type EchartsOptionType = any;
}
```

## 内部组件

### CzmCustomOverlay
- **类型**: CzmCustomOverlay
- **描述**: 内部使用CzmCustomOverlay来实现覆盖层的显示和管理

### ECharts实例
- **类型**: any
- **描述**: 自动创建和管理的ECharts实例，通过 echartsDiv.chartInstance 访问

## 使用示例

### 基本使用
```javascript
// 创建ECharts覆盖层对象
const { CzmEChartsOverlay } = czm_earth3d_2025.czm_earth3d_core;
const echartsOverlay = g_czmApps[0].createObjFromClass(CzmEChartsOverlay);

// 设置ECharts配置
echartsOverlay.echartsOption = {
  title: { text: '示例图表' },
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [120, 200, 150, 80, 70] }]
};
```

### 自定义容器样式
```javascript
const { CzmEChartsOverlay } = czm_earth3d_2025.czm_earth3d_core;
const echartsOverlay = g_czmApps[0].createObjFromClass(CzmEChartsOverlay);

// 设置ECharts配置
echartsOverlay.echartsOption = {
    title: { text: '示例图表' },
    xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data: [120, 200, 150, 80, 70] }]
};

// 自定义容器尺寸
echartsOverlay.echartsDiv.container.style.width = '500px';
echartsOverlay.echartsDiv.container.style.height = '350px';

// 自定义图表容器样式
echartsOverlay.echartsDiv.chartsDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
echartsOverlay.echartsDiv.chartsDiv.style.boxShadow = '0 2px 12px rgba(255, 255, 255, 0.15)';

// 调整图表大小以适应新的容器尺寸
echartsOverlay.echartsDiv.chartInstance.resize();
```

### 动态更新图表数据
```javascript
const { CzmEChartsOverlay } = czm_earth3d_2025.czm_earth3d_core;
const echartsOverlay = g_czmApps[0].createObjFromClass(CzmEChartsOverlay);

// 初始配置
echartsOverlay.echartsOption = {
  title: { text: '实时数据' },
  xAxis: { type: 'category', data: ['10:00', '10:05', '10:10', '10:15', '10:20'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [120, 132, 101, 134, 90] }]
};

// 模拟实时数据更新
let dataIndex = 5;
setInterval(() => {
  const now = new Date();
  const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
  const newValue = Math.floor(Math.random() * 100);

  const currentOption = echartsOverlay.echartsOption;
  currentOption.xAxis.data.push(timeStr);
  currentOption.series[0].data.push(newValue);

  // 保持最多显示10个数据点
  if (currentOption.xAxis.data.length > 10) {
    currentOption.xAxis.data.shift();
    currentOption.series[0].data.shift();
  }

  // 更新图表
  echartsOverlay.echartsOption = { ...currentOption };
}, 5000);
```

### 创建不同类型的图表
```javascript
const { CzmEChartsOverlay } = czm_earth3d_2025.czm_earth3d_core;
const echartsOverlay = g_czmApps[0].createObjFromClass(CzmEChartsOverlay);

// 柱状图
echartsOverlay.echartsOption = {
  title: { text: '季度销售数据' },
  tooltip: {},
  xAxis: { type: 'category', data: ['Q1', 'Q2', 'Q3', 'Q4'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [120, 200, 150, 80] }]
};

// 饼图
echartsOverlay.echartsOption = {
  title: { text: '产品占比' },
  tooltip: {},
  series: [{
    type: 'pie',
    data: [
      { value: 335, name: '产品A' },
      { value: 310, name: '产品B' },
      { value: 234, name: '产品C' },
      { value: 135, name: '产品D' },
      { value: 1548, name: '产品E' }
    ]
  }]
};

// 隐藏覆盖层
echartsOverlay.show = false;
```
