# CzmLabelTest

## 概述

CzmLabelTest 是 CzmEarth3DObj 的派生类（测试图元），用于把文字以**面向屏幕（billboard）**方式、与输入 Canvas **逐像素 1:1 对齐**（不拉伸、不放缩）地渲染在 3D 地球场景中。

工作流程：

1. 按 `text` / `fontSize` / `fontFamily` / `color` / `backgroundColor` / `padding` 属性在离屏 Canvas 上光栅化文字，Canvas 尺寸 = 文字包围盒（整数像素）+ 2 × 内边距
2. 通过内部 `CzmTexture.copyFromCanvas` 把 Canvas 作为**1:1 纹理**上传（不缩放）
3. 内部 `CzmCustomPrimitive` 渲染一个四边形，顶点着色器把锚点（`lbh`）投影到窗口像素坐标后**取整对齐**，再叠加整数像素偏移，使 quad 在屏幕上恰好覆盖 Canvas 像素尺寸

底层使用 CzmCustomPrimitive 进行 WebGL 渲染，渲染通道为 OVERLAY（始终面向屏幕、绘制在最上层、不受深度遮挡）。

## 像素对齐原理（对应 WebGL2 文字不发虚方案）

| 条件 | 本图元的实现 |
|------|-------------|
| 纹理 = 画布背衬 1:1 | Canvas 尺寸即文字实际像素尺寸，`copyFromCanvas` 直传，不缩放不拉伸 |
| 顶点整数像素对齐 | 锚点窗口坐标 `floor(x+0.5)` 取整；四角偏移 `left=-floor(w/2)`、`right=left+w`、`bottom=-floor(h/2)`、`top=bottom+h`，左右/上下边缘均为整数像素 |
| LINEAR + CLAMP_TO_EDGE + 无 mipmap | 使用 Cesium 纹理默认采样器（LINEAR/LINEAR/CLAMP_TO_EDGE/CLAMP_TO_EDGE），运行时校验并告警 |
| 尺寸变化时重光栅化 | 文字相关属性变化 → 重绘 Canvas → `copyFromCanvas` 重建纹理，绝不拉伸旧纹理 |
| DPR | 不参与字号：`fontSize` 为设备像素（物理像素）语义，不随 `window.devicePixelRatio` 缩放 |

> 注意：字号 `fontSize` 是**设备像素**（物理像素）。CzmLabelTest 逐像素 1:1 显示，28px 字号即 28 个物理像素。而 Cesium 原生 Label（CzmLabel）与 DOM 标签（CzmCustomLabel）的字号是 **CSS 像素**语义（高 DPR 屏幕上会按 dpr 放大）。**与其他标签对比时需换算**：设置 `fontSize = 目标CSS字号 × window.devicePixelRatio`，视觉大小才能一致（见示例3）。若不需要与 CSS 像素标签对比，直接按设备像素设置即可（这是最小、最清晰的 1:1 语义）。

> ⚠️ 像素对齐前提（必设）：使用前必须设置 `viewer.resolutionScale = window.devicePixelRatio`，使 Cesium 绘制缓冲分辨率 = 屏幕物理分辨率。若保持默认 1，在高 DPR 屏幕上 1 个绘制缓冲像素会被放大到多个物理像素，文字会被双线性拉伸发虚，逐像素对齐失效。示例中均已包含此设置。

限制：仅支持 3D 场景模式；2D / 哥伦布视图模式由于坐标投影体系不同暂不支持（ECEF 锚点与投影世界坐标不一致）。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制图元是否可见。`lbh` 为 null 时即使 show 为 true 也不显示
- **事件**: showChanged

### lbh
- **类型**: [number, number, number] | null（经度、纬度、高度）
- **默认值**: [116.3912, 39.9075, 100]
- **描述**: 锚点位置（度、度、米）。标签显示在锚点的窗口坐标位置（面向屏幕），为 null 时图元不显示
- **事件**: lbhChanged

### text
- **类型**: string
- **默认值**: "CzmLabelTest"
- **描述**: 文字内容（单行文本）
- **事件**: textChanged

### fontSize
- **类型**: number
- **默认值**: 28
- **描述**: 字号，单位：设备像素（物理像素，即 Canvas 光栅化像素，也即 Label 显示的屏幕像素）。不随 devicePixelRatio 缩放
- **事件**: fontSizeChanged

### fontFamily
- **类型**: string
- **默认值**: "sans-serif"
- **描述**: 字体族，如 sans-serif、Microsoft YaHei
- **事件**: fontFamilyChanged

### color
- **类型**: string
- **默认值**: "#ffffff"
- **描述**: 文字颜色，CSS 颜色字符串（如 `#ffffff`、`red`、`rgba(255,255,255,1)`）
- **事件**: colorChanged

### backgroundColor
- **类型**: string | null
- **默认值**: "rgba(0, 0, 0, 0.6)"
- **描述**: 背景颜色，CSS 颜色字符串；null 表示透明背景。默认半透明黑底便于观察像素对齐效果
- **事件**: backgroundColorChanged

### padding
- **类型**: [number, number]
- **默认值**: [4, 4]
- **描述**: Canvas 内边距 [水平, 垂直]（设备像素）。Canvas 尺寸 = 文字包围盒 + 2 × 内边距，quad 尺寸与 Canvas 逐像素一致
- **事件**: paddingChanged

### pixelOffset
- **类型**: [number, number]
- **默认值**: [0, 0]
- **描述**: 相对锚点的屏幕像素偏移 [水平, 垂直]（设备像素）。语义与 Cesium Billboard/Label 一致：正值向右、向下
- **事件**: pixelOffsetChanged

## 方法

### flyTo(options?)
- **描述**: 飞行到标签锚点位置，默认视距 2000 米
- **参数**: options.viewDistance / options.viewDistanceRatio / options.duration
- **返回**: CzmFlyToPromiseType | null（lbh 未设置时返回 null）

### customPrimitive
- **类型**: CzmCustomPrimitive（只读）
- **描述**: 内部使用的 CzmCustomPrimitive 实例，便于高级调试

## 使用示例

```javascript
const label = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmLabelTest);
label.text = 'Hello CzmLabelTest';
label.fontSize = 28;
label.color = '#ffffff';
label.backgroundColor = 'rgba(0, 0, 0, 0.6)';
label.lbh = [116.39, 39.9, 100];
label.flyTo();