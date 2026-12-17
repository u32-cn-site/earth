# CzmTextModel

## 概述

CzmTextModel 用于把文字输入直接变成 3D 体块模型展示，与 CzmSvgModel 是**同级兄弟**（都直接继承框架基类 CzmEarth3DObj）。内部把文字参数排版为 SVG（含精确 viewBox），交给两者共享的 `CzmSvgBody` 组件的 opentype.js 字形轮廓拉伸管线生成立体文字，因此具备与 CzmSvgModel 相同的定位、渲染与拾取能力（组合而非继承）。

主要特性：
- 直接输入 `text` 文字（支持中文与英文），无需手写 SVG
- 多行文字：`\n` 手动换行；可选 `maxWidth` 自动换行（按字形宽度贪心断行，中英文通用）
- `textAlign` 多行水平对齐：`left` / `center` / `right`
- `lineHeight` 行高倍数、`letterSpacing` 字间距（可为负收紧）
- 字体复用 CzmSvgBody 管线：默认内置 Noto Sans SC 子集（中英文），`fontUrl` 可覆盖
- 排版精确测量：viewBox 按字体度量（ascent/descent/advance）自动计算，文字不被裁剪；字体加载完成前后自动重排
- 文字块默认中心锚定（`originRatio=[0.5,0.5]`），可改为底部中心 `[0.5,1]`（地标牌）、左边缘中点 `[0,0.5]` 等
- `height` 控制立体字厚度，`color` 控制文字颜色（alpha < 1 半透明渲染）
- 具备 CzmSvgBody 的 lbh/hpr/scale/pixelSize/heightReference/视距范围/flyTo/编辑器等全部能力
- 两点定大小：`setLbhsByPointsPicker()`（点选两次，连线长度=文字块实际高度，宽度按几何宽高比跟随）/ `setLbhsByPointsEditor()`（拖两个控制点）

## 属性

### text
- **类型**: string
- **默认值**: "请输入文字"
- **描述**: 文字内容，`\n` 换行；为空白时清空模型
- **事件**: textChanged

### fontSize
- **类型**: number
- **默认值**: 100
- **描述**: 排版坐标系下的文字大小；必须为正数，非法赋值告警并忽略
- **事件**: fontSizeChanged

### textAlign
- **类型**: 'left' | 'center' | 'right'
- **默认值**: 'center'
- **描述**: 多行文字的水平对齐方式（以最长行为基准）
- **事件**: textAlignChanged

### lineHeight
- **类型**: number
- **默认值**: 1.2
- **描述**: 行高倍数，行距 = fontSize × lineHeight；必须为正数
- **事件**: lineHeightChanged

### letterSpacing
- **类型**: number
- **默认值**: 0
- **描述**: 字符之间的额外间距（排版坐标系单位），可为负收紧；非 0 时整串 kerning 失效（逐字定位）
- **事件**: letterSpacingChanged

### maxWidth
- **类型**: number | null
- **默认值**: null
- **描述**: 自动换行宽度；超过该宽度自动换行，null 表示仅按 `\n` 手动换行
- **事件**: maxWidthChanged

### fontUrl
- **类型**: string
- **默认值**: ""
- **描述**: 字体文件 URL（TTF/OTF），留空使用内置 Noto Sans SC 子集字体
- **事件**: fontUrlChanged

### height
- **类型**: number
- **默认值**: 10
- **描述**: 文字的立体拉伸厚度（米）
- **事件**: heightChanged

### color
- **类型**: [number, number, number, number]
- **默认值**: [1, 1, 1, 1]
- **描述**: 文字颜色（RGBA，各分量 0-1），alpha < 1 时按半透明渲染
- **事件**: colorChanged

### lighting
- **类型**: boolean
- **默认值**: true
- **描述**: 光照开关；false 为 flat 模式直接按颜色显示
- **事件**: lightingChanged

### originRatio
- **类型**: [number, number] | null
- **默认值**: [0.5, 0.5]
- **描述**: 文字块锚定在 lbh 位置的相对点（相对排版 viewBox）：[0.5,0.5]=中心、[0.5,1]=底部中心、[0,0.5]=左边缘中点
- **事件**: originRatioChanged

其余属性（show / lbh / hpr / scale / pixelSize / maximumScale / minimumScale / heightReference / viewDistanceRange / parseWarnings 等）由组合的 `CzmSvgBody` 组件提供、经本类转发，含义与 CzmSvgModel 完全一致，详见 CzmSvgModel 文档。

## 使用示例

```javascript
const text = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmTextModel);
text.text = '前线指挥所';
text.lbh = [116.39, 39.9, 100];
text.height = 10;                    // 立体字厚度
text.color = [1, 0.8, 0.2, 1];
text.flyTo();

// 多行 + 自动换行 + 底部锚定地标牌
const label = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmTextModel);
label.text = '一段较长的说明文字会按宽度自动换行';
label.maxWidth = 600;
label.textAlign = 'left';
label.originRatio = [0.5, 1];
label.heightReference = 1;
label.lbh = [116.39, 39.9, 0];
```

## 备注

- 字体按需动态加载（opentype.js + 默认字体子集），不影响主包体积；字体未就绪时按估算度量排版，就绪后自动精确重排
- 字体未覆盖的字符会记入 parseWarnings 并显示为空白
- 修改文字/排版参数后自动重新生成 SVG 并重建几何
