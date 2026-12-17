# CzmSnow

## 概述
CzmSnow 是雪效后处理类，继承自CzmEarth3DObj。用于在三维场景中添加雪效效果，通过后处理阶段实现雪的渲染。雪效包含飘落的雪花和地面雪覆盖两个部分，可以增强场景的真实感和冬季氛围。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制雪效是否显示（包括飘落的雪花和地面雪覆盖）
- **事件**: showChanged

### ratio
- **类型**: number
- **默认值**: 1.0
- **描述**: 雪花速度比例，值越大雪花飘落速度越快
- **事件**: ratioChanged

### coverAlpha
- **类型**: number
- **默认值**: 0
- **描述**: 地面雪覆盖透明度，值越大雪覆盖效果越明显。0表示无雪覆盖，1表示完全雪白覆盖
- **事件**: coverAlphaChanged

## 方法

无公共方法

## 特殊功能
- 后处理效果：使用 Cesium PostProcessStage 实现雪效
- 双重效果：包含飘落的雪花和地面雪覆盖两个部分
- 动态效果：基于帧数的雪花飘落动画
- 场景融合：将雪效与原始场景颜色混合
- 法线感知：地面雪覆盖基于法线信息计算积雪程度

## 内部组件

### snow
雪花后处理阶段对象，负责渲染飘落的雪花效果

### snowCover
雪覆盖后处理阶段对象，负责渲染地面雪覆盖效果

## 使用示例

```javascript
// 创建雪效对象
const { CzmSnow } = czm_earth3d_2025.czm_earth3d_core;
const snow = g_czmApps[0].createObjFromClass(CzmSnow);

// 设置雪效参数
snow.ratio = 1.0; // 正常雪花速度
snow.coverAlpha = 0.5; // 中等雪覆盖程度
snow.show = true;

// 调整雪花速度
snow.ratio = 2.0; // 加快雪花飘落速度
snow.ratio = 0.5; // 减慢雪花飘落速度

// 调整雪覆盖程度
snow.coverAlpha = 0.8; // 强烈雪覆盖
snow.coverAlpha = 0.2; // 轻微雪覆盖
snow.coverAlpha = 0; // 无雪覆盖

// 只显示飘落的雪花，不显示雪覆盖
snow.ratio = 1.0;
snow.coverAlpha = 0;
snow.show = true;

// 隐藏雪效
snow.show = false;

// 销毁对象
app.destroyObj(snow);
```
