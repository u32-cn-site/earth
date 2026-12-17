# CzmPltSvg2Points

## 概述
CzmPltSvg2Points 是SVG两点标绘对象类，继承自CzmEarth3DObj。用于基于SVG创建两点标绘对象，通过两个控制点定位和缩放SVG图形。内部委托给CzmNPointsPlotting实现。

通过 `svgOrTypeOrUrl` 属性支持三种绘制方式（按判定顺序）：

| 方式 | 值形态 | 底层标绘类型 | 适用场景 |
|------|--------|-------------|---------|
| **注册型** | 命中全局xyz2PointsPlottingInfosMap的类型标识 | `__builtin__/basic/xyz2PointsPlottingFromType`（options 传 `{type}`） | 可复用SVG，需先调用静态方法 `registerSvgType()` 注册 |
| **直接型** | trim后以 `<` 开头的SVG字符串 | `__builtin__/basic/xyz2PointsPlotting`（options 传 `{info}`） | 临时SVG，转换结果保存在实例上，不写入全局map |
| **URL型** | 其余非空值，视为SVG文件URL | 同直接型（fetch加载后按直接型处理） | SVG文件托管在远端，支持 `${CzmEarth3DAssets}` 等环境变量 |

适用于自定义图标、特殊标记、图文标注等场景。

> 关联：若需在 CzmNPointsPlotting 上参数化使用（`xyzFuncOptions` 直接携带 SVG 文本），可选用子类型 `__builtin__/basic/xyz2PointsPlottingFromSvg`，两点锚定/宽高比语义与本类一致（详见 CzmNPointsPlotting.md「SVG 两点标绘子类型」）。

## 静态方法

### registerSvgType(typeKey, svgStr)
- **参数**:
  - typeKey: string - 类型标识
  - svgStr: string - SVG字符串
- **返回值**: boolean - 是否注册成功
- **描述**: 将SVG转换后注册到全局xyz2PointsPlottingInfosMap，之后可通过svgOrTypeOrUrl属性引用。适合需要复用的SVG。
- **示例**:
  ```javascript
  CzmPltSvg2Points.registerSvgType('my-arrow', '<svg width="100" height="100">...</svg>');
  ```

## 属性

### svgOrTypeOrUrl
- **类型**: string
- **默认值**: ''
- **描述**: SVG数据源，三种形态自动判定（按判定顺序）：
  - **注册型**：值为已注册的类型标识（需先调用 `CzmPltSvg2Points.registerSvgType()` 注册），从全局xyz2PointsPlottingInfosMap获取标绘数据
  - **直接型**：值trim后以 `<` 开头，视为SVG字符串，自动调用svg2Xyz2PointsPlotting转换为标绘数据，**结果保存在实例上，不写入全局map**
  - **URL型**：其余非空值视为SVG文件URL，经dynamicStrManager解析环境变量后fetch加载（支持 `${CzmEarth3DAssets}` 等环境变量），加载结果按直接型处理；异步加载带竞态保护
- **事件**: svgOrTypeOrUrlChanged
- **示例**:
  ```javascript
  // 直接型（闭合三角，面+描边均可见）
  svgPlotting.svgOrTypeOrUrl = '<svg width="100" height="100"><path d="M50,10 L90,90 L10,90 Z" fill="blue" stroke="red" stroke-width="2"/></svg>';

  // 注册型（需要先 registerSvgType 注册）
  svgPlotting.svgOrTypeOrUrl = 'my-arrow';

  // URL型
  svgPlotting.svgOrTypeOrUrl = '${CzmEarth3DAssets}/images/svgs/tree.svg';
  ```

### currentTypeKey
- **类型**: string | null
- **默认值**: null
- **描述**: 当前使用的标绘类型键（只读）。注册型模式下为类型标识的值；直接型/URL型模式下为null。
- **跟随机制**: 注册型且未设置anchorPoints时，底层走类型引用路径（每次渲染实时查全局map），此时重新调用 `registerSvgType(同名, 新SVG)`，所有引用该键的对象**自动换装**，无需逐个修改；一旦设置anchorPoints即转为副本模式（不再跟随重新注册），将anchorPoints置回null可恢复跟随。currentTypeKey始终记录来源键，可用于程序化判断对象是否引用某类型（如批量管理）
- **事件**: currentTypeKeyChanged

### anchorPoints
- **类型**: [vmath.N2, vmath.N2] | null
- **默认值**: null
- **描述**: 控制点锚定位置，动态指定两个控制点（lbhs）各自锚定到 SVG 的哪个位置。使用 ratio 空间（y轴向上）：

  ```
  SVG坐标(y向下)          ratio空间(y向上)
  (0,0)────►x            (0,1)──────(1,1)
    │                      │          │
    │y                   y │          │
    ▼                      │          │
  (0,H)                  (0,0)──────(1,0)
  ```

  - **null（默认）**：使用SVG内部默认锚点（data-vtxf-helper路径的前两个点，或左下角[0,0]/右上角[1,1]）
  - **设置后**：anchorPoints[0]为lbhs[0]的锚定位置，anchorPoints[1]为lbhs[1]的锚定位置
  - 校验为全或无：任一点非法（长度不为2或含非有限数）时整体忽略并回退默认（控制台告警）
  - 注册型注意：设置锚点后底层改为info副本（不改全局map原对象），此后重新registerSvgType同名类型，本实例不会自动跟随；置回null即恢复跟随模式
  - 赋值须传新数组，原地修改元素（如`obj.anchorPoints[0][0]=0.5`）不会触发更新
- **事件**: anchorPointsChanged
- **示例**:
  ```javascript
  // lbhs[0]锚定SVG底边中点，lbhs[1]锚定顶边中点（箭头尾部贴第一点、头部指向第二点）
  svgPlotting.anchorPoints = [[0.5, 0], [0.5, 1]];

  // 恢复SVG内部默认
  svgPlotting.anchorPoints = null;
  ```

### aspectRatio
- **类型**: number
- **默认值**: 1
- **描述**: 宽高比（X 方向乘数），改变 SVG 图形相对两点连线的宽高比例。内容（填充面/线条/文字锚点）与 anchorPoints 锚点使用**同一变换**（ratio 空间整体 `x *= ratio`）：
  - 两个控制点锚定的内容仍钉在对应 lbh 上**不脱锚**；沿两点连线方向的尺寸不变，**垂直方向拉伸/压缩**（`2` = 图形变宽为 2 倍、`0.5` = 变窄一半，两点间距离与方向始终由 lbhs 决定）
  - **描边线宽不变**：线条按中心线渲染，线宽是独立渲染属性，不受几何缩放影响
  - **`<text>` 文字不变形**：文字由渲染侧按两点框架均匀标定缩放，字形不会被拉扁，大小随标绘整体自动跟随；文字世界位置随 Point 坐标缩放跟随图形，画布内钉点 originRatio 保持原值（字块以文字锚点为中心对齐，不偏移）
  - 三种输入方式（注册型/直接型/URL型）均生效；`data-vtxf-scale-type` 三种缩放模式兼容
  - 必须为正数，非正数告警并忽略赋值；赋值后自动重算
- **事件**: aspectRatioChanged
- **示例**:
  ```javascript
  svgPlotting.aspectRatio = 2;   // 图形相对两点连线变宽 2 倍（线宽、文字字形不变）
  svgPlotting.aspectRatio = 1;   // 恢复原始宽高比
  ```

### lbhs
- **类型**: vmath.N3[]
- **默认值**: []
- **描述**: 两点坐标数组 [[lon1, lat1, h1], [lon2, lat2, h2]]。第一点为起始位置，第二点决定缩放和方向。
- **事件**: lbhsChanged
- **示例**:
  ```javascript
  svgPlotting.lbhs = [[116.39, 39.9, 0], [116.49, 39.9, 0]];
  ```

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制SVG标绘是否可见
- **事件**: showChanged

### plottingConfig
- **类型**: Partial&lt;CzmPlottingBase.PlottingConfigType&gt;
- **默认值**: {}
- **描述**: 标绘样式配置，直接透传给底层CzmNPointsPlotting。所有字段可选（Partial），渲染端按 `{ ...CzmPlottingBase.defaultPlottingConfig, ...plottingConfig }` 合并生效，**未设置的字段走默认值**
- **事件**: plottingConfigChanged
- **注意**:
  - setter 为**整体替换**（不是字段级合并）：修改时须展开保留已有配置，如 `obj.plottingConfig = { ...obj.plottingConfig, zIndex: 1 }`；原地修改字段（如 `obj.plottingConfig.zIndex = 1`）不会触发更新
  - 颜色一律 `[R, G, B, A]` 数组，取值范围 0-1
  - 属性面板「样式配置」分组的轮廓颜色/填充颜色等控件，就是本对象单字段的读写封装（见下方映射关系）

**取值语义**（三层覆盖，优先级从高到低）：

| 前缀 | 语义 |
|------|------|
| `override*` | 只要设置了（非null），**无条件覆盖**所有要素的对应属性 |
| （无前缀，要素自身） | SVG要素自带的样式（如 `__vtxf_color`），优先于 default |
| `default*` | 要素自身未设置时使用 |
| `replaced*` | 要素颜色**等于**该值时被当成「未设置」处理，回退到 default（用于把某些颜色视为透明占位） |

**完整字段表**（33个字段，按作用对象分组）：

**线**（作用于SVG转换出的线要素 MultiLineString）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showLine` | boolean | `true` | 是否显示线 |
| `defaultLineColor` | [r,g,b,a] | `[1,1,1,1]` | 要素未指定颜色时使用 |
| `defaultLineWidth` | number | `2` | 要素未指定宽度时使用（像素） |
| `overrideLineColor` | [r,g,b,a]\|null | `null` | 无条件覆盖所有线颜色 |
| `overrideLineWidth` | number\|null | `null` | 无条件覆盖所有线宽度 |
| `replacedLineColor` | [r,g,b,a]\|null | `null` | 命中该颜色的要素视为未设置颜色 |
| `defaultLineMaterialJson` | object\|null | `null` | 默认材质JSON（渐变/纹理等） |
| `overrideLineMaterialJson` | object\|null | `null` | 覆盖材质JSON |

**多边形轮廓**（作用于面要素 Polygon 的描边）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showOutline` | boolean | `true` | 是否显示轮廓 |
| `defaultOutlineColor` | [r,g,b,a] | `[1,1,1,1]` | 面未指定描边色时使用 |
| `defaultOutlineWidth` | number | `2` | 面未指定描边宽时使用（像素） |
| `overrideOutlineColor` | [r,g,b,a]\|null | `null` | 无条件覆盖所有轮廓颜色 |
| `overrideOutlineWidth` | number\|null | `null` | 无条件覆盖所有轮廓宽度 |
| `replacedOutlineColor` | [r,g,b,a]\|null | `null` | 命中该颜色的面视为未设置描边色 |
| `defaultOutlineMaterialJson` | object\|null | `null` | 默认轮廓材质JSON |
| `overrideOutlineMaterialJson` | object\|null | `null` | 覆盖轮廓材质JSON |

**多边形填充**（作用于面要素 Polygon 的填充）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showFill` | boolean | `true` | 是否显示填充 |
| `defaultFillColor` | [r,g,b,a] | `[1,1,1,0.6]` | 面未指定填充色时使用 |
| `overrideFillColor` | [r,g,b,a]\|null | `null` | 无条件覆盖所有填充颜色 |
| `replacedFillColor` | [r,g,b,a]\|null | `null` | 命中该颜色的面视为未设置填充色 |
| `defaultFillMaterialJson` | object\|null | `null` | 默认填充材质JSON |
| `overrideFillMaterialJson` | object\|null | `null` | 覆盖填充材质JSON |

**点**（`<text>` 文字走点通道渲染：`showPoint` 控制文字显隐、`overrideHeight` 可整体抬高文字；`overridePointColor`/`overridePointSize` 对 svg 型文字无效）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `showPoint` | boolean | `true` | 是否显示点 |
| `defaultPointColor` | [r,g,b,a] | `[1,1,1,1]` | 点默认颜色 |
| `defaultPointSize` | number | `6` | 点默认大小（像素） |
| `overridePointColor` | [r,g,b,a]\|null | `null` | 无条件覆盖点颜色 |
| `overridePointSize` | number\|null | `null` | 无条件覆盖点大小 |
| `replacedPointColor` | [r,g,b,a]\|null | `null` | 命中该颜色的点视为未设置颜色 |

**通用**：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `overrideHeight` | number\|null | `null` | 覆盖所有点的高度值（米） |
| `overrideExtrudedHeight` | number\|null | `null` | 覆盖拉伸高度（米），产生立体厚度效果 |
| `depthTest` | boolean | `true` | 是否深度测试；false 时始终最前显示 |
| `ground` | boolean | `false` | 是否贴地 |
| `zIndex` | number | `0` | 渲染层级，越大越靠前 |

**与便捷属性的映射关系**（同一数据的两个读写入口，改哪个都等效）：

| 便捷属性 | 对应 plottingConfig 字段 |
|------|------|
| `outlineColor` | `overrideOutlineColor` |
| `outlineWidth` | `overrideOutlineWidth` |
| `fillColor` | `overrideFillColor` |
| `showOutline` / `showFill` / `ground` | 同名字段 |

- **示例**:
  ```javascript
  // 整体染红 + 置顶显示（setter 整体替换，展开保留已有配置）
  svgPlotting.plottingConfig = {
      ...svgPlotting.plottingConfig,
      overrideLineColor: [1, 0, 0, 1],      // 线要素染红
      overrideLineWidth: 3,
      overrideFillColor: [1, 0, 0, 0.4],    // 面要素半透明红
      depthTest: false,                     // 关闭深度测试，始终可见
      zIndex: 1,
  };

  // 属性面板等价操作：「高级配置 → 标绘配置」json-editor 中直接粘贴 Partial JSON
  {
      "overrideLineColor": [1, 0, 0, 1],
      "overrideLineWidth": 3,
      "overrideFillColor": [1, 0, 0, 0.4],
      "depthTest": false,
      "zIndex": 1
  }
  ```

### outlineColor
- **类型**: vmath.Color | null
- **默认值**: null（未设置时返回null，表示不覆盖，渲染走defaultOutlineColor链）
- **描述**: 轮廓覆盖颜色RGBA（范围0-1）。是 `plottingConfig.overrideOutlineColor` 的读写封装，设置后无条件覆盖所有面要素的描边颜色
- **事件**: outlineColorChanged

### fillColor
- **类型**: vmath.Color | null
- **默认值**: null（未设置时返回null，表示不覆盖，渲染走defaultFillColor链）
- **描述**: 填充覆盖颜色RGBA（范围0-1）。是 `plottingConfig.overrideFillColor` 的读写封装，设置后无条件覆盖所有面要素的填充颜色
- **事件**: fillColorChanged

### outlineWidth
- **类型**: number | null
- **默认值**: null（未设置时返回null，表示不覆盖，渲染走defaultOutlineWidth链）
- **描述**: 轮廓覆盖宽度（像素）。是 `plottingConfig.overrideOutlineWidth` 的读写封装，设置后无条件覆盖所有描边宽度
- **事件**: outlineWidthChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选) - 飞行选项
- **返回值**: CzmFlyToPromiseType | null
- **描述**: 飞行到SVG标绘位置，自动调整相机视角。
- **示例**:
  ```javascript
  // 同步调用（不需要await）
  svgPlotting.flyTo();
  
  // 或使用await等待飞行完成
  await svgPlotting.flyTo();
  
  // 带选项的飞行
  svgPlotting.flyTo({ viewDistanceRatio: 1.5 });
  ```
- **参数**: 无
- **返回值**: PointsPicker
- **描述**: 通过多点选取器设置控制点。
- **示例**:
  ```javascript
  svgPlotting.setLbhsByPointsPicker();
  ```

### setLbhsByPointsEditor()
- **参数**: 无
- **返回值**: PointsEditor
- **描述**: 通过多点编辑器设置控制点。
- **示例**:
  ```javascript
  svgPlotting.setLbhsByPointsEditor();
  ```

## SVG格式要求

### 基本结构
```xml
<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M50,10 L90,90 L10,90 Z" fill="blue" fill-opacity="0.4" stroke="red" stroke-width="2"/>
</svg>
```

### 必需属性
- **width**: SVG宽度（数值，如"100"）
- **height**: SVG高度（数值，如"100"）

> ⚠️ **width、height 与 viewBox 的宽高必须相等（正方形画布）**，否则图形加载到地球上会变形，原因见下节。

### viewBox必须为正方形（宽=高，硬性要求）

归一化时 **x 除以 viewBox 宽度、y 除以 viewBox 高度，两者独立进行**。viewBox 非正方形时，归一化空间（ratio 空间）本身各向异性；而 FixedAspectRatio 等缩放类型保持的正是这个已变形空间的几何，因此失真会原样呈现在地球上——**与纬度无关，赤道上同样明显**，极易误判为渲染问题。

- **失真倍数 = viewBox宽高比**。例如 240×150 画布：纵向被放大 240/150 = **1.6 倍**（看起来像横向压缩），画布内 45° 斜线在地球上变成约 58°，弧线矢高/弦长比从 0.29 变为 0.46
- **正确写法**：width = height，viewBox 宽高相等（归一化基准优先取 viewBox，无 viewBox 时用 width/height，无论哪个都必须宽高相等）。仓库内正例：`pub/assets/images/svgs/3.svg`（240×240）、`test/svgs/t1/*.svg`（120×120）

```xml
<!-- ✓ 正确：正方形画布 -->
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">

<!-- ✗ 错误：240×150 非正方形，地球上纵向拉伸1.6倍 -->
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150" viewBox="0 0 240 150">
```

正方形画布下，SVG 所见即地球所得（赤道处严格等比例；中高纬度尚有随纬度增大的少量横向压缩，约为 1/cos(纬度) 倍，来自底层度空间变换，属已知近似）。

文字要素的缩放标定已按两点平均纬度做 cos(纬度) 补偿（要素坐标反投影回球面后地面尺寸缩为 cos(φ) 倍，而独立渲染的文字模型不随之压缩，未补偿时高纬度处文字会偏大 1/cos(φ) 倍），文字与图形在上述近似下保持一致。

**自动告警**：registerSvgType 注册时、直接型/URL 型加载时会自动检测画布正方形性（判定规则与解析器一致：有效 viewBox 优先，否则 width/height），非正方形输出 `[CzmPltSvg2Points]` 控制台告警，提示变形方向与倍数。

### 支持的元素
- `<path>` - 路径元素（主要）
- `<rect>` - 矩形
- `<circle>` - 圆形
- `<ellipse>` - 椭圆
- `<polygon>` - 多边形
- `<polyline>` - 折线
- `<text>` - 文字（需 `x`/`y` 定位属性，详见下方「文字（`<text>`）渲染说明」）

### 支持的样式
以下五个样式项支持**两种书写形式**（可混用，取值优先级：`style` 内联样式 > path 自身属性 > `<svg>` 根属性，与 CSS 规范一致，根属性值作为继承默认）：

- **stroke**: 描边颜色（如"red"、"#ff0000"、"rgb(255,0,0)"）
- **fill**: 填充颜色（如"blue"、"#0000ff"、"rgb(0,0,255)"）
- **stroke-width**: 描边宽度（数值）
- **stroke-opacity**: 描边透明度（0-1）
- **fill-opacity**: 填充透明度（0-1）

书写形式示例：

```xml
<!-- 形式一：style 内联样式（CSS 语法，分号分隔） -->
<path d="..." style="fill:blue;fill-opacity:0.4;stroke:red;stroke-width:2"/>

<!-- 形式二：元素属性（presentation attributes） -->
<path d="..." fill="blue" fill-opacity="0.4" stroke="red" stroke-width="2"/>
```

注意：style 内联样式按分号拆分解析，最后一项**不带尾分号也能正确解析**；颜色支持 CSS 命名色（red/blue 等 148 种）、`#hex`、`rgb()`、`rgba()`。

### 绘制判定规则
转换器按**样式属性独立判定**每个元素生成什么要素，与路径是否闭合无关：

| 元素样式状态 | 生成的要素 |
|------|------|
| fill 有效（存在、≠`none`、颜色可解析） | **面要素**（Polygon） |
| stroke 有效（存在、≠`none`） | **线要素**（MultiLineString） |
| fill 与 stroke 均有效 | 面要素 + 线要素**各一个**（叠加） |
| 完全无样式信息（无 style、path 与 svg 根均无上述属性） | 面要素（空 properties，按默认黑色填充渲染，与 SVG 规范默认一致） |
| 带 `data-vtxf-helper` 属性（且首段路径≥2点） | **不绘制**，其前两个点用作控制点锚定 |
| `<text>`（带 `x`/`y` 定位属性） | **文字要素**（svg 型 Point），不参与 fill/stroke 判定，由 CzmSvgModel 渲染为字形轮廓体块（见「文字（`<text>`）渲染说明」） |
| `<text>` 缺 `x`/`y` | 不生成，控制台告警「缺少 x/y 定位属性，已跳过」 |

重要提示：
- **不闭合/少于3个点的路径生成的面是零面积、渲染不可见**（如 `M0,0 L100,100` 两点线段的面部分）。画线条的标准写法是 `fill="none" stroke="颜色"`；想要可见的面，路径必须闭合（`Z` 结尾）且至少 3 个点
- fill 值存在但颜色无法解析时按无填充处理；此时若 stroke 也无效，该 path 不生成任何要素
- `stroke="none"` 显式禁用线条；未写 stroke 时不影响面要素自带的描边标记


### 文字（`<text>`）渲染说明

**渲染链路**：`<text>` → svg 型文字要素（Point）→ PlottingSvgModels → CzmSvgModel 字形轮廓体块（opentype.js 取字形轮廓 → 三角化面）。每个 `<text>` 元素对应一个独立的 CzmSvgModel 实例。

**字体**：固定使用默认字体 NotoSansSC-Common.ttf（ASCII + GB2312 一级常用汉字，中英文均可显示），暂无用户侧字体配置入口。字体异步加载：就绪前文字暂缺（控制台有提示），就绪后自动出现，无需重建对象。

**视觉规格**：
- 拉伸厚度为 0，平面显示；无光照，按 `fill` 原色直显（不受光照方向影响变暗）
- 随两个控制点**缩放与旋转**，与图形保持一致（画布坐标系内所见即所得）
- 缩放标定已按两点平均纬度做 cos(纬度) 补偿（见「viewBox必须为正方形」节），高纬度处文字与图形比例依然精确
- 世界空间体块渲染，随相机距离近大远小

**显隐与样式控制**：
- `plottingConfig.showPoint: false` 隐藏全部文字（文字走点通道渲染）
- 文字颜色由 SVG 的 `fill` 决定；`plottingConfig` 的 `overrideLineColor`/`overrideFillColor`/`overridePointColor` 均不影响文字
- `ground: true` 贴地时文字同步贴地

**支持的文字属性**：
- `x`/`y`（必需，基线锚点，相对画布左上角）
- `<tspan>` 子元素：`x`/`y` 绝对定位、`dx`/`dy` 相对偏移
- `text-anchor`：start（默认）/ middle / end
- `font-size`：字号（未写时按 SVG 规范默认 16）
- `fill`：颜色（支持 svg 根属性继承；`<g>` 拍平后祖先 fill 会下放为元素自身属性）
- `transform`：支持全部变换类型（matrix/translate/scale/rotate 含旋转中心/skewX/skewY），支持多段变换拼接（如 `<g transform>` 拍平后下放的组合变换）

**已知限制**：
- 每个 `<text>` 一个独立 CzmSvgModel 实例（独立解析与三角化），文字数量很大时有性能开销
- 不支持渐变文字、阴影文字
- 无字体配置入口（固定 NotoSansSC）

**相关告警对照**：
| 告警 | 含义 |
|------|------|
| `<text> 缺少 x/y 定位属性，已跳过` | text 元素未写 `x`/`y`，未生成文字要素 |
| `<text> 字符 "xx" 当前字体未覆盖，可能显示为空白` | 所用字符不在默认字体子集内（生僻字符），对应字符不显示 |
| `<text> 字体尚未就绪，已跳过` | 字体异步加载中，加载完成后自动重建显示 |
| `<text> 无文本内容，已跳过` / `解析后无有效轮廓，已跳过` | text 元素为空或字形无轮廓 |


### 可选属性
- **data-vtxf-scale-type**: 缩放类型
  - `"FixedAspectRatio"` - 固定宽高比（默认）
  - `"FixedRotation"` - 固定旋转
  - `"FixedRotationAndAspectRatio"` - 固定旋转和宽高比
- **data-vtxf-helper**: 标记控制点路径（用于定义point0和point1）

## 使用示例

### 示例1：使用自定义SVG字符串
```javascript
const { CzmPltSvg2Points } = czm_earth3d_2025.czm_earth3d_core;

// 创建对象
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);

// 设置SVG字符串
svgPlotting.svgOrTypeOrUrl = `
  <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
    <path d="M50,0 L100,100 L0,100 Z" fill="red" stroke="black" stroke-width="2"/>
  </svg>
`;

// 设置两点坐标
svgPlotting.lbhs = [
  [116.39, 39.9, 0],  // 北京
  [116.49, 39.95, 0]  // 向东北约10km
];

// 设置样式
svgPlotting.fillColor = [0, 1, 0, 0.5];  // 半透明绿色
svgPlotting.outlineColor = [1, 1, 1, 1]; // 白色轮廓
svgPlotting.outlineWidth = 3;

// 飞行到标绘位置
svgPlotting.flyTo();
```

### 示例2：使用多点选取器交互式设置
```javascript
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);

svgPlotting.svgOrTypeOrUrl = '<svg width="100" height="100"><circle cx="50" cy="50" r="40" fill="blue"/></svg>';

// 通过多点选取器交互式设置两点
svgPlotting.setLbhsByPointsPicker();
```

### 示例3：注册型 - 使用 registerSvgType 预注册类型
```javascript
// 首先注册预定义类型（静态方法，传SVG字符串即可）
const ok = CzmPltSvg2Points.registerSvgType('my-arrow', '<svg width="100" height="100"><path d="..."/></svg>');

// 使用预定义类型
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);
svgPlotting.svgOrTypeOrUrl = 'my-arrow';
svgPlotting.lbhs = [[116.39, 39.9, 0], [116.49, 39.9, 0]];
```

### 示例4：URL型 - 通过URL自动加载SVG文件
```javascript
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);

// 设置SVG文件URL，支持 ${CzmEarth3DAssets} 等环境变量，自动fetch加载
svgPlotting.svgOrTypeOrUrl = '${CzmEarth3DAssets}/images/svgs/tree.svg';
svgPlotting.lbhs = [[116.39, 39.9, 0], [116.69, 39.95, 0]];
svgPlotting.flyTo();
```

### 示例5：anchorPoints - 动态指定控制点锚定位置
```javascript
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);

// 箭头图形：默认锚点是左下角/右上角
svgPlotting.svgOrTypeOrUrl = '<svg width="100" height="100"><path d="M10,10 L90,50 L10,90 L30,50 Z" fill="rgba(255,100,0,0.6)" stroke="orange" stroke-width="3"/></svg>';

// 动态指定锚点：lbhs[0]锚定SVG底边中点(50,100)，lbhs[1]锚定顶边中点(50,0)
// 效果：箭头尾部的底边中点贴在lbhs[0]，箭头顶点指向lbhs[1]
svgPlotting.anchorPoints = [[0.5, 0], [0.5, 1]];

svgPlotting.lbhs = [[116.39, 39.9, 0], [116.49, 39.95, 0]];
svgPlotting.flyTo();

// 运行中动态改锚点（赋新数组）：
svgPlotting.anchorPoints = [[0, 0.5], [1, 0.5]];  // 改为左中/右中锚定
svgPlotting.anchorPoints = null;                   // 恢复SVG内部默认
```

### 示例6：厚度 - overrideExtrudedHeight 拉伸立体效果
```javascript
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);
svgPlotting.svgOrTypeOrUrl = '<svg width="100" height="100"><path d="M50,5 L61,38 L95,38 L68,58 L79,91 L50,71 L21,91 L32,58 L5,38 L39,38 Z" fill="rgba(0,170,255,0.6)" stroke="rgba(0,200,255,1)" stroke-width="3"/></svg>';
svgPlotting.lbhs = [[116.55, 39.9, 0], [116.61, 39.9, 0]];

// 设置厚度：plottingConfig 为整体替换，展开写法保留原有配置（单位：米）
svgPlotting.plottingConfig = {
    ...svgPlotting.plottingConfig,
    overrideExtrudedHeight: 1000,
};

svgPlotting.flyTo({ viewDistance: 60000 });

// 运行中动态调整（赋新对象，原地修改不触发更新）：
svgPlotting.plottingConfig = { ...svgPlotting.plottingConfig, overrideExtrudedHeight: 3000 };  // 加厚
svgPlotting.plottingConfig = { ...svgPlotting.plottingConfig, overrideExtrudedHeight: null };   // 置null恢复平面

// 注意：厚度仅在非贴地模式生效（ground 默认 false）；俯视视角看不出厚度，需倾斜视角观察
```

### 示例7：查看可用的预定义类型
```javascript
// 在属性配置面板点击"打印类型"按钮
// 或在控制台执行
console.log(Object.keys(czm_earth3d_2025.czm_earth3d_core.vplotting.xyz2PointsPlottingInfosMap));
```

### 示例8：图文组合标注（path + text）
```javascript
const svgPlotting = g_czmApps[0].createObjFromClass(CzmPltSvg2Points);

// 圆形色块图标 + 名称文字，图文混排
svgPlotting.svgOrTypeOrUrl = `<svg width="120" height="80" xmlns="http://www.w3.org/2000/svg">
  <circle cx="30" cy="40" r="22" fill="rgba(0, 170, 255, 0.6)" stroke="rgb(0, 200, 255)" stroke-width="2"/>
  <text x="60" y="46" font-size="18" fill="white">站点A</text>
</svg>`;

svgPlotting.lbhs = [[116.39, 39.9, 0], [116.40, 39.9, 0]];
svgPlotting.flyTo();

// 文字显隐由 plottingConfig.showPoint 控制（文字走点通道渲染，图形不受影响）
svgPlotting.plottingConfig = { ...svgPlotting.plottingConfig, showPoint: false };  // 隐藏文字
svgPlotting.plottingConfig = { ...svgPlotting.plottingConfig, showPoint: true };   // 重新显示
```

## 内部实现

### 委托模式
CzmPltSvg2Points 内部委托给 CzmNPointsPlotting 实现，根据svgOrTypeOrUrl的判定结果动态切换 nPlottingType：
- **注册型+锚点未设置**（值命中全局映射表且anchorPoints为null）：nPlottingType = '__builtin__/basic/xyz2PointsPlottingFromType'，xyzFuncOptions = `{ type }`
- **注册型+锚点已设置**：从全局map浅拷贝info并应用anchorPoints覆盖（不改map原对象），切到底层直接型，xyzFuncOptions = `{ info: 副本 }`
- **直接型**（值以'<'开头）：nPlottingType = '__builtin__/basic/xyz2PointsPlotting'，xyzFuncOptions = `{ info }`（info保存在实例上）
- **URL型**（其余非空值）：经dynamicStrManager解析环境变量后fetch加载，加载结果按直接型处理（异步加载带竞态保护，仅应用未被覆盖的最新结果；同一URL加载结果有缓存，锚点变化只重算覆盖不重复fetch）

三种形态应用标绘数据时统一叠加 anchorPoints 覆盖（类外纯函数 applyAnchorOverrides）：anchorPoints为null或非法时用info原值（SVG内部默认），合法时返回浅拷贝+新point0/point1数组。

### SVG转换流程
1. 设置 svgOrTypeOrUrl 时按注册型/直接型/URL型判定
2. 直接型/URL型调用 svg2Xyz2PointsPlotting(svgStr) 解析SVG：path 生成面/线要素，`<text>` 生成 svg 型文字要素（Point）；info 附带 canvasSize（画布尺寸，供文字世界标定）
3. 将像素坐标转换为归一化坐标（0-1）
4. 直接型/URL型：info保存在实例上（不写全局map）；注册型：由 registerSvgType 写入全局map
5. 更新 nPointsPlotting 的 nPlottingType 和 xyzFuncOptions

### 坐标变换
- **FixedAspectRatio**: 固定宽高比，根据两点距离缩放
- **FixedRotation**: 固定旋转角度，根据两点方向旋转
- **FixedRotationAndAspectRatio**: 同时固定旋转和宽高比

注意：三种模式保持的都是 **SVG归一化空间（ratio空间）** 的几何，而 ratio 空间按 viewBox 宽、高独立归一化——viewBox 非正方形时图形必然变形（倍数=宽高比，与纬度无关），详见「SVG格式要求 → viewBox必须为正方形」。

## 与CzmNPointsPlotting的关系

CzmPltSvg2Points 是 CzmNPointsPlotting 的简化版，专门用于SVG两点标绘：
- CzmNPointsPlotting: 通用的多点标绘（3个或更多点）
- CzmPltSvg2Points: 专用的两点标绘（基于SVG）

两者内部都使用相同的标绘引擎 xyz2PointsPlotting。

## 命名空间类型

```javascript
export namespace CzmPltSvg2Points {
  export type SvgType = string;
  export type ScaleType = 'FixedAspectRatio' | 'FixedRotation' | 'FixedRotationAndAspectRatio';
  
  export type SvgPlottingInfo = {
    scaleType: ScaleType;
    point0: [number, number];
    point1: [number, number];
    ratiosFeatureCollection: any;
  }
}
```

## 常见问题

### Q: SVG不显示？
A: 检查以下几点：
1. SVG是否包含width和height属性
2. path元素的d属性是否有效
3. 控制台是否有错误信息（URL型会提示加载失败或转换失败原因）
4. 注册型确认类型已注册且currentTypeKey有值；URL型为异步加载，稍等后确认polygons已生成
5. 关注控制台带 `[CzmPltSvg2Points]` 前缀的告警：
   - **「未解析出任何图形要素」**：SVG中没有可识别的图形元素（支持path/rect/circle/ellipse/polygon/polyline/text）
   - **「存在不闭合的退化多边形（路径点数<3）」**：某个路径的填充面渲染不可见（如两点线段的面），其线条部分不受影响仍会显示；纯线条建议用 `fill="none" stroke="颜色"` 写法
   - **「SVG画布非正方形（viewBox/width·height 宽×高）」**：画布宽高不等使归一化空间各向异性，地球上图形按宽高比变形（与纬度无关，赤道同样失真）；请将 width、height、viewBox 宽高改为相等值
6. 样式写在元素属性上（如 `fill="red"`）与写在style内联（`style="fill:red"`）均已支持；若两者都没写，按默认黑色填充处理

### Q: 线条path为什么设置了fill也看不到填充面？
A: 见「SVG格式要求 → 绘制判定规则」。fill决定要不要生成面要素，但**面是否可见取决于路径几何**：不闭合或少于3个点的路径生成的面是零面积、渲染不可见。线条标准写法 `fill="none" stroke="颜色"`。

### Q: 图形加载到地球后被横向压缩/纵向拉伸？
A: 几乎一定是 **viewBox 不是正方形**。归一化按 viewBox 宽、高独立进行，非正方形画布使 ratio 空间各向异性，失真倍数 = 宽/高（如 240×150 → 纵向放大1.6倍），**赤道上同样明显**。把 width、height、viewBox 宽高都改为相等即可。另：中高纬度尚有约 1/cos(纬度) 的横向压缩残留，属底层度空间变换的已知近似，与该问题无关。

### Q: 如何预定义多个SVG类型？
A: 调用静态方法注册：
```javascript
CzmPltSvg2Points.registerSvgType('arrow1', '<svg ...>...</svg>');
CzmPltSvg2Points.registerSvgType('arrow2', '<svg ...>...</svg>');
```

### Q: 如何控制缩放行为？
A: 在SVG中添加 data-vtxf-scale-type 属性：
```xml
<svg data-vtxf-scale-type="FixedRotation">
```

### Q: 支持渐变和阴影吗？
A: 当前版本不支持渐变和阴影，只支持纯色填充和描边。

## 特殊功能
- 交互式设置控制点：setLbhsByPointsPicker() / setLbhsByPointsEditor()
- 相机飞行：支持 flyTo() 方法
- 拾取：支持 allowPicking 属性
- 两点标绘：基于两个控制点定位和缩放

## 版权所有 © 2025 北京尽飞科技有限公司
