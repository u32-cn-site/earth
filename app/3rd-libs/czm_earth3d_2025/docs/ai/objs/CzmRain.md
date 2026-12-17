# CzmRain

## 概述
CzmRain 是雨效后处理类，继承自CzmEarth3DObj。用于在三维场景中添加雨效效果，通过后处理阶段实现雨的渲染。雨效可以增强场景的真实感和氛围感，特别是在模拟天气条件时。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制雨效是否显示
- **事件**: showChanged

### ratio
- **类型**: number
- **默认值**: 1.0
- **描述**: 雨效速度比例，值越大雨滴下落速度越快
- **事件**: ratioChanged

## 方法

无公共方法

## 特殊功能
- 后处理效果：使用 Cesium PostProcessStage 实现雨效
- 动态效果：基于帧数的雨滴动画
- 场景融合：将雨效与原始场景颜色混合

## 内部组件

### postProcessStage
Cesium 后处理阶段对象，使用自定义片段着色器实现雨效效果

## 使用示例

```javascript
// 创建雨效对象
const { CzmRain } = czm_earth3d_2025.czm_earth3d_core;
const rain = g_czmApps[0].createObjFromClass(CzmRain);

// 设置雨效参数
rain.ratio = 1.0; // 正常雨速
rain.show = true;

// 调整雨效速度
rain.ratio = 2.0; // 加快雨速
rain.ratio = 0.5; // 减慢雨速

// 隐藏雨效
rain.show = false;

// 销毁对象
app.destroyObj(rain);
```
