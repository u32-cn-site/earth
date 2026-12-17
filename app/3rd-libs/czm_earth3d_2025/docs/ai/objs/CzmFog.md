# CzmFog

## 概述
CzmFog 是雾效后处理类，继承自CzmEarth3DObj。用于在三维场景中添加雾效效果，通过后处理阶段实现雾的渲染。雾效可以增强场景的真实感和深度感，特别是在大范围地形或远距离观察时。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制雾效是否显示
- **事件**: showChanged

### fogByDistance
- **类型**: [number, number, number, number]
- **默认值**: [10, 0.0, 2000, 1.0]
- **描述**: 雾效距离参数，控制雾效在不同距离的浓度：
  - [0]: 近处距离，雾效开始出现的距离
  - [1]: 近处雾浓度，近处距离处的雾效浓度（0.0-1.0）
  - [2]: 远处距离，雾效达到最大浓度的距离
  - [3]: 远处雾浓度，远处距离处的雾效浓度（0.0-1.0）
- **事件**: fogByDistanceChanged

### fogColor
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 雾效颜色 RGBA 值（0.0-1.0）：
  - [0]: 红色分量
  - [1]: 绿色分量
  - [2]: 蓝色分量
  - [3]: 透明度分量
- **事件**: fogColorChanged

## 方法

无公共方法

## 特殊功能
- 后处理效果：使用 Cesium PostProcessStage 实现雾效
- 深度感知：基于深度信息计算雾效强度
- 颜色混合：将雾效颜色与原始场景颜色混合

## 内部组件

### postProcessStage
Cesium 后处理阶段对象，使用自定义片段着色器实现雾效效果

## 使用示例

```javascript
// 创建雾效对象
const { CzmFog } = czm_earth3d_2025.czm_earth3d_core;
const fog = g_czmApps[0].createObjFromClass(CzmFog);

// 设置雾效参数
fog.fogByDistance = [10, 0.0, 2000, 1.0]; // [近处距离, 近处雾浓度, 远处距离, 远处雾浓度]
fog.fogColor = [0.8, 0.8, 0.8, 1.0]; // 灰色雾
fog.show = true;

// 调整雾效参数
fog.fogByDistance = [50, 0.2, 5000, 0.9]; // 更浓的远距离雾
fog.fogColor = [0.9, 0.95, 1.0, 1.0]; // 蓝白色雾

// 隐藏雾效
fog.show = false;

// 销毁对象
app.destroyObj(fog);
```
