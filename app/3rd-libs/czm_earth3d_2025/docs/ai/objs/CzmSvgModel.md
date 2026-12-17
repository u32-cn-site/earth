# CzmSvgModel

## 概述

CzmSvgModel 是 CzmEarth3DObj 的派生类，用于把 SVG 文本中的几何元素解析后沿局部 Z 轴拉伸为 3D 体块，作为模型图元显示在 3D 地球场景中。

图元对象本身只是「壳」：全部状态与渲染由组合的 `CzmSvgBody` 组件承载，本类只做类型登记、持有组件与属性转发（组合优于继承；`CzmTextModel` 与它是同级兄弟，共用同一个组件，而不是继承它）。

主要特性：
- 接收一段 SVG 文本，自动解析其中的几何元素并拉伸为 3D 体块
- 支持的 SVG 元素：`<path>`、`<rect>`、`<circle>`、`<ellipse>`、`<polygon>`、`<polyline>`、`<use>`、`<g>`、`<text>`
- 支持 `<path>` 的所有命令（M/L/H/V/C/S/Q/T/A/Z），曲线命令自动离散化为线段
- 支持带洞多边形（SVG fill-rule=evenodd 的复合路径）
- 支持 SVG 的 transform 变换（matrix/translate/scale/rotate/skewX/skewY）
- 支持每元素颜色（fill 属性）或全局单色；元素未书写 fill 时可用 defaultFillColor 指定默认填充色（默认黑）
- 支持 stroke 描边：stroke 非 none 的元素按中心线生成线宽体块（颜色取 stroke，含 stroke-opacity/opacity，线宽含 transform 缩放）；闭合路径（z 结尾且终点精确回到起点）自动去除首尾重复点后按"环带"输出，内部保持空心。环过细导致内腔塌缩、或闭环点数过多（校验代价超限）时，环带退化为实心属预期兜底
- 支持 `<text>` 文本：通过 opentype.js 按需提取字体轮廓为多边形并拉伸（默认内置 Noto Sans SC 子集字体，支持中文与英文，可用 fontUrl 指定自定义字体）
- 支持 aspectRatio 宽高比：X 方向整体拉伸形状，stroke 线宽保持绝对值不变，`<text>` 字形不变形仅按锚点平移跟随
- 完整的位置、姿态、缩放、矩阵变换属性
- 解析过程中的不支持元素会记录到 parseWarnings 属性

不支持的元素（会写入 parseWarnings 并跳过）：
- `<line>`：线段无面积，无法拉伸
- `<image>`：栅格图像无几何轮廓，无法拉伸
- `<tspan>`：暂不支持独立文本（建议内联在 `<text>` 中）

底层使用 CzmCustomPrimitive 进行 WebGL 渲染，采用 earcut 进行带洞多边形三角化。opentype.js 与默认字体在需要时动态加载（`${CzmEarth3DAssets}/scripts/opentypejs/...`），不影响主包体积。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制图元是否可见
- **事件**: showChanged

### svgOrSvgUrl
- **类型**: string
- **默认值**: ""
- **描述**: SVG 文本或 SVG 文件的 URL。以 `<` 开头的字符串按 SVG 文本直接解析；否则视为 URL，自动 fetch 加载后解析为 SVG
- **事件**: svgOrSvgUrlChanged

### height
- **类型**: number
- **默认值**: 10
- **描述**: 沿局部 Z 轴的拉伸高度（米）
- **事件**: heightChanged

### aspectRatio
- **类型**: number
- **默认值**: 1
- **描述**: 宽高比（X 方向乘数），改变 SVG 图形的宽高比例：`1` 不变；`2` 图形整体在 X 方向拉伸为 2 倍（Y 方向与拉伸高度 height 不变）。只拉伸形状，不拉伸线宽——stroke 线宽保持绝对值不变（先拉伸中心线、再按原线宽膨胀）；`<text>` 字形不变形，仅按文字锚点整体平移跟随图形拉伸。必须为正数，非正数告警并忽略赋值。修改后自动重建几何
- **事件**: aspectRatioChanged

### color
- **类型**: [number, number, number, number]（RGBA，归一化到 0~1）
- **默认值**: [1, 1, 1, 1]
- **描述**: 全局填充颜色。仅在 useElementColor 为 false 时生效。alpha < 1 时自动切换为半透明渲染（TRANSLUCENT pass + alpha 混合），如 `[1, 0.3, 0.3, 0.5]` 为半透明红色；alpha = 1 时不透明
- **事件**: colorChanged

### useElementColor
- **类型**: boolean
- **默认值**: false
- **描述**: 是否使用 SVG 元素自身的 fill 颜色（per-vertex color）。启用后每个图形按其 fill 属性着色；未书写 fill 的元素使用 defaultFillColor
- **事件**: useElementColorChanged

### defaultFillColor
- **类型**: [number, number, number, number]（RGBA，归一化到 0~1）
- **默认值**: [0, 0, 0, 1]（黑，即 SVG 规范默认填充色，行为与不设置时一致）
- **描述**: 默认填充色。SVG 中元素及其所有祖先都没有书写 fill 时，用该颜色生成填充（替代 SVG 规范的黑色）；祖先 `<g fill="...">` 已指定时仍随祖先颜色。显式 `fill="none"` / `transparent` 保持无填充；`fill="url(...)"`（渐变/图案暂不支持）回退到该颜色并告警；`<text>` 未书写 fill 时文字颜色同样跟随该值。**仅在 useElementColor 为 true 时生效**（关闭时整体走 color 单一着色）
- **事件**: defaultFillColorChanged

### origin
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: SVG 坐标系下的原点位置。为 null 时自动取 SVG 中的 c3d-origin 标记点，无标记则取 SVG 中心；为具体数值（如 `[110, 20]`）时以该值为准
- **事件**: originChanged

### originRatio
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 原点在 SVG 尺寸中的比例位置：`[0, 0]` 对应 viewBox 左上角、`[1, 1]` 对应右下角、`[0.5, 0.5]` 对应中心，换算为 `[viewBox.x + rx*width, viewBox.y + ry*height]`。非 null 时优先于 origin；为 null 时回退 origin，origin 也为 null 时用 SVG 内部默认值（c3d-origin 标记或 viewBox 中心）。SVG 缺少 viewBox 与 width/height 尺寸信息时无法换算，告警后按回退链处理
- **事件**: originRatioChanged

### svgOrigin
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: （只读）从 SVG 自动解析出的原点：优先取 `id="c3d-origin"` 元素的代表点，无标记则取 SVG 中心。没有 SVG 时为 null
- **事件**: svgOriginChanged

### autoFlipY
- **类型**: boolean
- **默认值**: true
- **描述**: 是否翻转 Y 轴。SVG 坐标系 Y 轴向下，翻转后符合 3D 中 Y 轴向上的习惯
- **事件**: autoFlipYChanged

### segmentation
- **类型**: number
- **默认值**: 64
- **描述**: 曲线（贝塞尔/圆弧）离散化的线段数。值越大曲线越平滑，但顶点数越多
- **事件**: segmentationChanged

### fontUrl
- **类型**: string
- **默认值**: ""
- **描述**: 字体文件（TTF/OTF）的 URL，用于 `<text>` 文本的轮廓提取。为空时使用内置默认字体（Noto Sans SC 子集，含 ASCII 与 GB2312 一级 3755 常用汉字，默认支持中文与英文）。可指定自定义字体覆盖，支持 `${CzmEarth3DAssets}` 等环境变量
- **事件**: fontUrlChanged

### fontLoaded
- **类型**: boolean
- **默认值**: false
- **描述**: （只读）当前使用的字体是否已加载完成。首次遇到含 `<text>` 的 SVG 时，SDK 会按需加载 opentype.js 与字体文件，加载完成后自动重建几何并置为 true
- **事件**: fontLoadedChanged

### parseWarnings
- **类型**: string[]
- **默认值**: []
- **描述**: SVG 解析过程中的警告信息（只读），列出哪些元素未被支持或解析异常
- **事件**: parseWarningsChanged

### lbh
- **类型**: [number, number, number] | null（经度、纬度、高度）
- **描述**: 图元的位置。单位：度、度、米
- **事件**: lbhChanged

### hpr
- **类型**: [number, number, number]（航向、俯仰、翻滚，度）
- **描述**: 图元的旋转角度
- **事件**: hprChanged

### scale
- **类型**: [number, number, number] | null
- **描述**: 图元的 X、Y、Z 三轴缩放
- **事件**: scaleChanged

### modelMatrix
- **类型**: [number x 16] | null
- **描述**: 直接设置图元的 4x4 变换矩阵（列主序），设置后会覆盖 lbh/hpr/scale 的组合效果
- **事件**: modelMatrixChanged

### localXyz / localHpr / localScale
- **类型**: [number, number, number] | null
- **描述**: 在 lbh 局部坐标系中的额外位置/姿态/缩放偏移
- **事件**: localXyzChanged / localHprChanged / localScaleChanged

### pixelSize
- **类型**: number | null
- **默认值**: null
- **描述**: 屏幕像素大小，单位 像素/米。null 按实际物理尺寸显示；设置后模型在屏幕上的显示大小 = 实际尺寸 × pixelSize，不随相机距离变化
- **事件**: pixelSizeChanged

### maximumScale
- **类型**: number | null
- **默认值**: null
- **描述**: pixelSize 动态缩放的最大比例钳制，防止近距离观察时模型过大，null 表示不限制
- **事件**: maximumScaleChanged

### minimumScale
- **类型**: number | null
- **默认值**: null
- **描述**: pixelSize 动态缩放的最小比例钳制，防止远距离观察时模型过小，null 表示不限制
- **事件**: minimumScaleChanged

### heightReference
- **类型**: Cesium.HeightReference
- **默认值**: Cesium.HeightReference.NONE
- **描述**: 高度参考模式（无/贴地/相对地面）
- **事件**: heightReferenceChanged

### viewDistanceRange
- **类型**: [number, number] | null
- **默认值**: null
- **描述**: 视距范围 [最小, 最大]（米），相机距离在此范围内图元才可见
- **事件**: viewDistanceRangeChanged

## 方法

### flyTo(options?)
飞行到图元位置。viewDistance 自动按包围盒对角线计算。
- **参数**: options（可选）- 飞行选项
- **返回**: CzmFlyToPromiseType | null

### setLbhByMovingEditor()
挂载移动编辑器，通过鼠标拖动调整图元位置。

### setLbhByPointPicker()
挂载点选器，通过点击地图拾取位置。

### setLbhsByPointsPicker()
两点定大小（点选两次）：第一个点落到 `lbh`，两点连线定朝向（`hpr`），**连线长度 = 图元 Y 向实际高度**（换算后写入 `scale`；宽度按几何宽高比跟随）。
内部复用 `LbhHprScalePicker`，通过 `scaleFactor = 1 / 几何Y向高度` 把"距离"换算成"实际尺寸"，图元不增加任何临时属性。

### setLbhsByPointsEditor()
同上的拖动版：挂两个控制点，拖动实时改位置 / 朝向 / 尺寸（复用 `LbhHprScaleEditor`）。

## 使用示例

### 基础用法

```javascript
const svgModel = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmSvgModel);
svgModel.svgOrSvgUrl = '<svg viewBox="0 0 100 100"><polygon points="20,20 80,20 50,80" fill="#ff0000"/></svg>';
svgModel.height = 30;
svgModel.lbh = [116.39, 39.9, 100];
svgModel.flyTo();
```

### 通过 URL 加载 SVG 文件

将 svgOrSvgUrl 设置为 SVG 文件的 URL，会自动加载并解析。支持 `${CzmEarth3DAssets}` 等环境变量。

```javascript
const m = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmSvgModel);
m.svgOrSvgUrl = '${CzmEarth3DAssets}/images/svgs/tree.svg';
m.height = 30;
m.lbh = [116.39, 39.9, 100];
// URL 加载是异步的，加载完成后自动拉伸显示；失败会写入 parseWarnings
```

### 启用每元素颜色

```javascript
const m = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmSvgModel);
m.useElementColor = true;
m.svgOrSvgUrl = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="80" height="80" fill="#ff5555"/>
  <circle cx="150" cy="50" r="40" fill="#5555ff"/>
  <polygon points="100,120 180,180 20,180" fill="#55ff55"/>
</svg>
`;
m.height = 20;
m.lbh = [116.39, 39.9, 0];
```

### 带洞多边形（甜甜圈）

```javascript
m.svgOrSvgUrl = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M 10 10 L 90 10 L 90 90 L 10 90 Z M 30 30 L 30 70 L 70 70 L 70 30 Z" fill-rule="evenodd"/>
</svg>
`;
m.height = 15;
```

### 文本（<text>）

`<text>` 文本会通过字体轮廓提取转为多边形后拉伸。默认使用内置 Noto Sans SC 子集字体（含 ASCII 与常用汉字，默认支持中文与英文），首次使用会自动加载 opentype.js 与字体。

```javascript
m.svgOrSvgUrl = `
<svg viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
  <text x="150" y="60" font-size="32" fill="#ffffff" text-anchor="middle">你好，三维世界 HELLO 3D</text>
</svg>
`;
m.height = 10;
m.lbh = [116.39, 39.9, 0];
```

支持的文本属性：`x`、`y`、`dx`、`dy`、`font-size`、`fill`、`text-anchor`（start/middle/end）、`transform`。
不支持（写入 parseWarnings 提示）：`<tspan>` 子元素、`letter-spacing`、逐字符 `x/y` 数组、`textPath`、粗体/斜体（需对应字体文件）。

### 指定自定义字体

默认内置 Noto Sans SC 子集覆盖 ASCII 与 GB2312 一级 3755 常用汉字（含全角标点）。若文本包含字体未覆盖的字符（生僻字、特殊符号等），可通过 `fontUrl` 指定自定义字体文件（需自托管）：

```javascript
m.fontUrl = '${CzmEarth3DAssets}/fonts/MyFont.ttf';
m.svgOrSvgUrl = `
<svg viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg">
  <text x="150" y="60" font-size="36" fill="#ff5555" text-anchor="middle">中文自定义字体</text>
</svg>
`;
m.height = 8;
```

字体未覆盖的字符会写入 parseWarnings 提示（如 `字符 "你" 当前字体未覆盖`）。字体加载完成后自动重建几何。

### 查看解析警告

```javascript
m.svgOrSvgUrl = '<svg><line x1="0" y1="0" x2="100" y2="100"/><text>hello</text><rect width="50" height="50"/></svg>';
console.log(m.parseWarnings);
// 输出类似：["<line> 是线段无面积，无法拉伸，已跳过"]
```

### 使用 c3d-origin 标记原点

SVG 中带 `id="c3d-origin"` 的元素，其代表点作为原点。该元素本身仍会被拉伸。

```javascript
m.svgOrSvgUrl = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <polygon points="20,20 80,20 50,80" fill="#ff5555"/>
  <circle id="c3d-origin" cx="50" cy="30" r="2" fill="#000"/>
</svg>
`;
m.height = 30;
// svgOrigin 自动解析为 [50, 30]（c3d-origin 代表点）
// 三角形和圆都以 [50, 30] 为原点居中
console.log(m.svgOrigin); // [50, 30]
```

**代表点提取规则**：
- `<circle>`/`<ellipse>`：`(cx, cy)`
- `<rect>`：中心 `(x + width/2, y + height/2)`
- `<polygon>`/`<polyline>`：points 第一个点
- `<path>`：第一个 M 命令位置
- `<use>`：`(x, y)`
- 其他元素：无法提取，加入 parseWarnings

### 手动覆盖原点

```javascript
m.origin = [110, 20];  // 以 [110, 20] 为原点（覆盖 SVG 解析结果）
m.origin = null;        // 恢复自动（取 c3d-origin 或 SVG 中心）
```

### 按比例指定原点（originRatio）

originRatio 以 viewBox 尺寸为基准按比例指定原点，与 SVG 的具体尺寸解耦：`[0, 0]`=viewBox 左上角、`[1, 1]`=右下角、`[0.5, 0.5]`=中心。非 null 时优先于 origin。

```javascript
m.originRatio = [0.5, 0.5];  // 以 viewBox 中心为原点
m.originRatio = [0.5, 1.0];  // 以 viewBox 底边中点为原点（SVG Y 向下，ratio 1.0 为底边）
m.originRatio = null;         // 回退 origin；origin 也为 null 时取 c3d-origin 或 SVG 中心
```

### 宽高比拉伸（线宽不变）

`aspectRatio` 在 SVG 坐标系上做 X 方向拉伸：形状（圆变椭圆、方变长方）跟随变化，但 stroke 线宽保持绝对值不变，`<text>` 文字不变形（按锚点平移跟随图形）。与 `scale` 的区别：`scale` 是渲染矩阵级的整体缩放，会把线宽一起拉伸；`aspectRatio` 是几何生成级的形状拉伸，线宽恒定。

```javascript
m.svgOrSvgUrl = `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <circle cx="60" cy="60" r="40" fill="none" stroke="#33ff88" stroke-width="8"/>
  <text x="60" y="115" font-size="16" fill="#ffffff" text-anchor="middle">标注</text>
</svg>
`;
m.height = 10;
m.aspectRatio = 2;   // 圆压扁为 2:1 椭圆，线宽仍是 8 个 SVG 单位对应的米数，文字不变形
m.lbh = [116.39, 39.9, 0];
m.flyTo();
```

## 坐标系说明

- SVG 原始坐标系：原点在左上角，X 向右，Y 向下
- 拉伸后的局部坐标系：原点为 originRatio（按 viewBox 比例换算）或 origin，均未设置时为 svgOrigin（c3d-origin 标记 / SVG 中心），X 向右，Y 向上（autoFlipY=true 时），Z 为拉伸方向（从 0 到 height）
- 全局坐标系：lbh 经纬度 + ENU 局部坐标系（X 东、Y 北、Z 上）

## 依赖

- `earcut`：带洞多边形三角化
- `svgpath`：SVG path 命令解析与变换
- `xmldom`：SVG XML 解析
- `opentype.js`：`<text>` 字体轮廓提取（运行时按需动态加载，非打包依赖）
- 内置字体：Noto Sans SC 子集（`${CzmEarth3DAssets}/scripts/opentypejs/fonts/NotoSansSC-Common.ttf`，含 ASCII 与常用 3755 汉字）
