# CzmNPointsPlotting

## 概述
CzmNPointsPlotting 是多点标绘对象类，继承自 CzmPlottingBase。提供基于多点标绘的通用对象，通过 `nPlottingType` 属性支持多种几何形状（如折线箭头、圆形、矩形、椭圆等）的动态创建与渲染。适用于军事标绘、地理信息标注、战术符号绘制等场景。

## 属性

### nPlottingType
- **类型**: string
- **默认值**: ''
- **描述**: 指定多点标绘的具体子类型（如 `__builtin__/basic/xyzPolylineArrow`）。
- **事件**: nPlottingTypeChanged

### xyzFuncOptions
- **类型**: { [k: string]: JsonValue }
- **默认值**: {}
- **描述**: 传递给当前标绘子类型的特定配置选项（如样式覆盖等）。
- **事件**: xyzFuncOptionsChanged

### plottingConfig
- **类型**: Partial<CzmPlottingBase.PlottingConfigType>
- **默认值**: {}
- **描述**: 标绘渲染样式配置（线/多边形轮廓/填充面/点的颜色、宽度、材质、显隐、贴地等），只需设置要修改的字段，未设置字段走缺省值。详细字段说明见下文「plottingConfig 样式配置」章节。
- **事件**: plottingConfigChanged

## 方法

### setLbhsByPointsPicker()
- **返回值**: PointsPicker 的附加结果
- **描述**: 通过 app 级多点选取器交互式设置控制点，点击地球逐点追加，达到 `maxPointsNum` 上限自动重置。

### setLbhsByPointsEditor()
- **返回值**: PointsEditor 的附加结果
- **描述**: 通过 app 级多点编辑器交互式编辑已有点位（可拖拽调整）。

- **示例**:
  ```javascript
  const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
  const obj = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
  obj.nPlottingType = '__builtin__/basic/xyzPolylineArrow';
  obj.setLbhsByPointsPicker();
  ```

> 注：`create(channel?, parentContext?)` 方法已废弃，文档与示例代码中禁止使用。

### printConfigMap()
- **参数**: 无
- **返回值**: void
- **描述**: 静态方法。在控制台打印所有已注册的多点标绘子类型键名。
- **示例**:
  ```javascript
  CzmNPointsPlotting.printConfigMap();
  ```

### registerNPlottingType(key, config)
- **参数**:
  - key: string - 标绘子类型标识符，建议使用 `__builtin__/custom/xxx` 命名以区分内置类型
  - config: NPlottingConfigType - 子类型配置（maxPointsNum、xyzFunc、xyzFuncOptions、computedInfo2Xyzs、helpText）
- **返回值**: void
- **描述**: 静态方法。运行时注册自定义多点标绘子类型的唯一入口。同步写入 `CzmNPointsPlotting.configMap` 与 `vplotting.configMap` 两张注册表，保证类型查找与属性面板下拉选项一致。重复注册同一 key 时覆盖旧配置并打印告警。
- **示例**:
  ```javascript
  const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
  CzmNPointsPlotting.registerNPlottingType('__builtin__/custom/myArrow', {
      maxPointsNum: 2,
      xyzFunc: (xyzs, options) => {
          // xyzs为墨卡托投影坐标（单位米），返回GeoJSON FeatureCollection（坐标同为墨卡托xyz）
          if (xyzs.length < 2) return null;
          return {
              geoJsonFeatureCollection: {
                  type: 'FeatureCollection',
                  features: [{
                      type: 'Feature',
                      geometry: { type: 'LineString', coordinates: [...xyzs] },
                      properties: { __vtxf_tags: ['main'] }
                  }]
              }
          };
      },
      xyzFuncOptions: {},
  });
  const plotting = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
  plotting.nPlottingType = '__builtin__/custom/myArrow';
  ```

## 特殊功能
- 交互式设置控制点：支持 `setLbhsByPointsPicker()` / `setLbhsByPointsEditor()` 方法
- 相机飞行：支持 `flyTo()` 方法（继承自基类）
- 拾取：支持 `allowPicking` 属性（继承自基类）
- 多点标绘：支持多种标绘算法（MultiPointsCreator / NPointsPlotting）
- 运行时扩展：支持 `registerNPlottingType()` 注册自定义标绘子类型
- SVG 两点标绘：`__builtin__/basic/xyz2PointsPlottingFromSvg` 子类型支持 `xyzFuncOptions` 直接携带 SVG 文本（见下文「SVG 两点标绘子类型」）
- 曲线箭头：`__builtin__/basic/xyzCurveArrow` 子类型，B 样条曲线 + 终点箭头（实心箭头/开放V形线两种形态，实心支持燕尾尾角，见下文「曲线箭头子类型」）
- 曲线SVG箭头：`__builtin__/basic/xyzCurveSvgArrow` 子类型，B 样条曲线 + 终点箭头（默认实心三角，可用 SVG 替换，见下文「曲线SVG箭头子类型」）
- 曲线空心箭头：`__builtin__/basic/xyzCurveHollowArrow` 子类型，带状箭身 + 尖角/尾角角度参数化燕尾箭头，尾部可选 SVG 定制（见下文「曲线空心箭头子类型」）

## 类型定义
```javascript
export namespace CzmNPointsPlotting {
  export type NPlottingConfigType = {
    maxPointsNum: number; // 最大点数
    xyzFunc: XyzFuncType; // 计算几何形状的函数
    xyzFuncOptions: { [k: string]: JsonValue }; // 默认配置选项
    computedInfo2Xyzs?: (computedInfo: any, options?: any) => { xyzs: [number, number, number][]; options?: any }; // 计算信息转坐标函数
    helpText?: string; // 帮助文本
  }

  export type XyzFuncType = (xyzs: [number, number, number][], options?: any) => XyzPlottingResultType | null;
}
```

## 使用示例

### 基础创建与配置
```javascript
// 创建多点标绘对象(折线箭头)
const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
const xyzPolylineArrow = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
xyzPolylineArrow.nPlottingType = '__builtin__/basic/xyzPolylineArrow';

// 交互式设置控制点，或直接赋值 xyzPolylineArrow.lbhs = [[116.39, 39.9, 0], [116.49, 39.95, 0]]
xyzPolylineArrow.setLbhsByPointsPicker();

// 设置标绘样式（走 plottingConfig）
xyzPolylineArrow.plottingConfig = {
    overrideLineColor: [1, 0, 0, 1]
};

// 设置子类型特定选项（算法参数，如箭头长度占比；颜色等样式请用 plottingConfig）
xyzPolylineArrow.xyzFuncOptions = {
    arrowRatio: 0.2
};

// 销毁对象
// app.destroyObj(xyzPolylineArrow);
```

### 查看可用类型与配置
```javascript
// 打印所有支持的子类型
czm_earth3d_2025.czm_earth3d_core.CzmNPointsPlotting.printConfigMap();

// 查看特定对象的默认配置（需在对象创建后）
// console.log(xyzPolylineArrow.defaultPlottingConfig);
```

## SVG 两点标绘子类型

子类型 `__builtin__/basic/xyz2PointsPlottingFromSvg` 支持在 `xyzFuncOptions` 中直接携带 SVG 文本：形状由 SVG 定义，两个控制点决定摆放（缩放/旋转/平移），锚定语义与 CzmPltSvg2Points 一致。

### xyzFuncOptions 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| svg | string | SVG 文本（与 CzmPltSvg2Points 可显示的 SVG 同源；不支持 URL，请先 fetch 成文本） |
| anchorPoints | [number, number][] | 可选。`[[x,y],[x,y]]`：两控制点各自锚定的 ratio 空间位置（[0,0]=SVG 左下角、[1,1]=右上角，y 向上）。缺省用 SVG 内 `data-vtxf-helper` 路径的前两个点，仍无则对角 [0,0]/[1,1] |
| aspectRatio | number | 可选（>0）。ratio 空间 X 方向等比缩放：内容与锚点同变不脱锚，沿线方向不变、垂直方向拉伸/压缩 |

### 说明

- 缩放模式由 SVG 根属性 `data-vtxf-scale-type` 控制（缺省 `FixedAspectRatio` 等比缩放；可选 `FixedRotation` / `FixedRotationAndAspectRatio`）
- 水平画的箭头类 SVG 建议 `anchorPoints: [[0, 0.5], [1, 0.5]]`，否则对角锚定会使图形相对两点连线斜约 45°
- 相同 SVG 文本有解析缓存，拖点等高频重算零重复解析；解析失败返回 null 并只告警一次
- 非法 anchorPoints / aspectRatio 告警忽略，回落缺省行为
- 复用型场景可用注册型 `__builtin__/basic/xyz2PointsPlottingFromType`：先 `CzmPltSvg2Points.registerSvgType(typeKey, svgStr)` 注册，再设 `xyzFuncOptions = { type: typeKey }`

### 示例：自定义 SVG 箭头
```javascript
const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
const arrow = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
arrow.nPlottingType = '__builtin__/basic/xyz2PointsPlottingFromSvg';
arrow.xyzFuncOptions = {
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">'
        + '<path d="M 0,20 L 70,20" style="fill:none;stroke:#FF0000;stroke-width:4"/>'
        + '<path d="M 70,8 L 100,20 L 70,32 Z" style="fill:#FF0000"/>'
        + '</svg>',
    anchorPoints: [[0, 0.5], [1, 0.5]], // 尾部/尖端锚点（水平箭头类 SVG 建议）
    // aspectRatio: 1.5,                 // 可选：改变相对两点连线的宽高比
};
// 点0=锚点0处（箭头尾），点1=锚点1处（箭头尖）；拖动控制点形状跟随
arrow.lbhs = [[116.39, 39.9, 0], [116.49, 39.95, 0]];
```

## 曲线SVG箭头子类型

子类型 `__builtin__/basic/xyzCurveSvgArrow`：多点经 B 样条（xyzBs3ComSpline）生成光滑曲线，曲线终点处放置箭头。箭尖钉在曲线终点；箭尾锚点钉在**曲线上**（从终点沿曲线弧长后退箭头长度处的实际点），箭头朝向沿锚线（弦）方向。缺省为实心三角箭头，可通过 `svgArrow` 参数用自定义 SVG 替换箭头样式。

### xyzFuncOptions 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| arrowRatio | number | 箭头长度 = 曲线点集包围盒对角线 × arrowRatio，缺省 0.05（非法值告警忽略） |
| showArrowSegment | boolean | 是否显示**箭头区间曲线段**（箭尾锚点→曲线终点之间被箭头覆盖的段），缺省 false 隐藏（曲线画到箭尾锚点为止；箭头长超过曲线总长时整条曲线不画） |
| curveRatio | number | 透传 xyzBs3ComSpline：曲线曲率 0-1，缺省 0.3 |
| stepsNum | number | 透传 xyzBs3ComSpline：曲线步数，缺省 20 |
| svgArrow | object | 可选。`{ svg, anchorPoints?, aspectRatio? }`：SVG 替换默认三角箭头，字段语义与「SVG 两点标绘子类型」一致 |

### 说明

- 箭尾锚点 = 曲线上从终点沿弧长后退 arrowLength 的点（跨段线性插值）；锚线为该两点弦，弯曲处弦长 < 弧长，箭头沿弦放置
- 缺省隐藏箭头区间曲线段（与箭头重叠）；`showArrowSegment: true` 显示完整曲线
- 缺省三角箭头底边中点落在箭尾锚点、尖端钉曲线终点（半张角固定 20°）
- svgArrow 的箭尖锚点钉在曲线终点；SVG 解析有缓存（相同文本零重复解析）；解析失败回落默认三角并只告警一次
- 水平画的箭头 SVG 建议 `svgArrow.anchorPoints: [[0, 0.5], [1, 0.5]]`（否则对角锚定会使箭头相对锚线斜约 45°）

### 示例
```javascript
const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
const curveSvgArrow = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
curveSvgArrow.nPlottingType = '__builtin__/basic/xyzCurveSvgArrow';
curveSvgArrow.lbhs = [[116.30, 39.8, 0], [116.60, 40.0, 0], [116.90, 39.75, 0], [117.20, 39.95, 0]];

// 缺省实心三角箭头（大小 = 包围盒对角线 × 0.05，可改 arrowRatio 调整）；箭头区间曲线段缺省隐藏
curveSvgArrow.xyzFuncOptions = { arrowRatio: 0.05 };

// 显示被箭头覆盖的尾部曲线段
curveSvgArrow.xyzFuncOptions = { arrowRatio: 0.05, showArrowSegment: true };

// 或用 SVG 自定义箭头样式
curveSvgArrow.xyzFuncOptions = {
    arrowRatio: 0.08,
    svgArrow: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">'
            + '<path d="M 0,20 L 70,20" style="fill:none;stroke:#FF0000;stroke-width:4"/>'
            + '<path d="M 70,8 L 100,20 L 70,32 Z" style="fill:#FF0000"/>'
            + '</svg>',
        anchorPoints: [[0, 0.5], [1, 0.5]],
        // aspectRatio: 1.5,
    },
};
```

### svgArrow 纯箭头样式示例

以下均为**纯箭头**（无杆，曲线本身就是箭杆）可直接复制的 SVG，统一 `viewBox="0 0 100 60"`、中线 y=30、箭尖在 x=100，配 `anchorPoints: [[0, 0.5], [1, 0.5]]` 使用。颜色改 `fill`/`stroke` 即可：

```javascript
// ① 实心三角
const svg1 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 0,5 L 100,30 L 0,55 Z" style="fill:#FF0000"/></svg>';

// ② 燕尾（后凹）
const svg2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 0,5 L 100,30 L 0,55 L 22,30 Z" style="fill:#FF8C00"/></svg>';

// ③ 雪佛龙（V 形描边，无填充）
const svg3 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 10,6 L 88,30 L 10,54" style="fill:none;stroke:#FFD700;stroke-width:10"/></svg>';

// ④ 弧刃燕尾（内凹弧线刃口）
const svg4 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 0,5 Q 50,35 100,30 Q 50,25 0,55 L 20,30 Z" style="fill:#00CC00"/></svg>';

// ⑤ 细长飞镖
const svg5 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 0,16 L 55,23 L 100,30 L 55,37 L 0,44 L 14,30 Z" style="fill:#00BFFF"/></svg>';

// ⑥ 后掠翼
const svg6 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M 0,12 L 28,22 L 100,30 L 28,38 L 0,48 L 12,30 Z" style="fill:#FF00FF"/></svg>';

// 使用（以燕尾为例）
curveSvgArrow.xyzFuncOptions = {
    arrowRatio: 0.12,
    svgArrow: { svg: svg2, anchorPoints: [[0, 0.5], [1, 0.5]] },
};
```

> 自定义要点：箭尖画在 x=100、箭尾对齐中线（y=画布高的一半）、几何对称于中线，配 `[[0,0.5],[1,0.5]]` 锚点即可贴合曲线末端；`arrowRatio` 控制箭头相对曲线的大小。

## 曲线箭头子类型

子类型 `__builtin__/basic/xyzCurveArrow`：多点经 B 样条（xyzBs3ComSpline）生成光滑曲线，曲线本体即箭身（一条 LineString），曲线终点处放置箭头。与「曲线SVG箭头子类型」结构一致（无 SVG 配置），箭头部有两种形态，用 `arrowStyle` 参数切换：

- `solid`（缺省）：实心箭头（闭合 Polygon 填充），`tailAngle` 尾角控制尾部开合——缺省 155 燕尾凹口（两翼后掠），180 平尾普通三角；曲线截断到基准点 P
- `line`：开放V形箭头线（`[左翼尖→终点→右翼尖]` 折线，不闭合、无底边、无填充）；曲线画到箭尖（完整曲线）

锚定语义：箭尖钉曲线终点；基准点 P 钉在**曲线上**（从终点沿弧长后退箭头长度处的实际点），箭头朝向沿 P→终点弦方向；翼尖距 = 弦长 / cos(半张角)，使张口恰好落在 P 两侧。

### xyzFuncOptions 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| arrowStyle | string | 箭头形态：`'solid'`（实心箭头，缺省）或 `'line'`（开放V形线），非法值告警回落 solid |
| arrowRatio | number | 箭头长度 = 曲线点集包围盒对角线 × arrowRatio，缺省 0.05（非法值告警忽略） |
| tipAngle | number | 箭尖张角度数，取值范围 (0, 180)，缺省 40（非法值告警回落缺省） |
| tailAngle | number | **solid 专属**：尾角度数（箭头尾的开合度），取值范围 (尖角, 180]，缺省 155；180 退化为平尾普通三角，越小燕尾凹口越深、翼刺越向后掠；非法值告警并按 180 处理 |
| curveRatio | number | 透传 xyzBs3ComSpline：曲线曲率 0-1，缺省 0.3 |
| stepsNum | number | 透传 xyzBs3ComSpline：曲线步数，缺省 20 |

### 说明

- 箭身即曲线本体；曲线显隐由形态自动决定：**line 形态曲线画到箭尖**（V 开放，完整曲线），**solid 形态曲线截断到基准点 P**（箭头长超过曲线总长时整条曲线不画）
- solid 形态箭头为填充面（plottingConfig **填充面配置**生效），line 形态 V 形线与曲线同为线条（plottingConfig **线配置**生效）；line 形态不响应 tailAngle
- 基准点 P = 曲线上从终点沿弧长后退 arrowLength 的点（跨段线性插值）；弯曲处弦长 < 弧长，箭头沿弦放置
- solid 翼刺深度由两角反解：w = h·sin(尾角/2) / sin((尾角−尖角)/2)（h = 箭尖→P 弦长）；尾角 180 退化为 h/cos(半尖角)，张口恰好落在 P 两侧
- solid 输出闭合 Polygon：平尾 `[左翼, 箭尖, 右翼]`、燕尾 `[左翼, 箭尖, 右翼, 凹口顶点P]`（凹口顶点 P 钉在曲线上）
- 非法参数按 options 引用去重告警一次并回落缺省行为

### 示例

```javascript
const { CzmNPointsPlotting } = czm_earth3d_2025.czm_earth3d_core;
const curveArrow = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
curveArrow.nPlottingType = '__builtin__/basic/xyzCurveArrow';
curveArrow.lbhs = [[116.30, 39.8, 0], [116.60, 40.0, 0], [116.90, 39.75, 0], [117.20, 39.95, 0]];

// 缺省：燕尾实心箭头（arrowStyle 'solid' + tailAngle 155，大小 = 包围盒对角线 × 0.05，可改 arrowRatio 调整）
curveArrow.xyzFuncOptions = { arrowRatio: 0.08, tipAngle: 40 };

// 平尾实心箭头（尾角 180 退化为普通三角）
curveArrow.xyzFuncOptions = { arrowRatio: 0.08, tipAngle: 40, tailAngle: 180 };

// 燕尾实心箭头（尾角 120，越小凹口越深）
curveArrow.xyzFuncOptions = { arrowRatio: 0.08, tipAngle: 40, tailAngle: 120 };

// 切换为开放V形箭头线（曲线画到箭尖，不响应 tailAngle）
curveArrow.xyzFuncOptions = { arrowStyle: 'line', arrowRatio: 0.08, tipAngle: 40 };
```

## 曲线空心箭头子类型

子类型 `__builtin__/basic/xyzCurveHollowArrow`：整体形态为「宽尖角 + 燕尾凹口 + 带状箭身」的曲线箭头。多点经 B 样条（xyzBs3ComSpline）生成光滑曲线，曲线展开为**渐缩带状箭身**（沿法线向两侧偏移出两条边线，宽度沿弧长线性渐缩），并与终点处**带燕尾凹口的箭头**连成**单条开放折线**（`__vtxf_tags: ['main']`，一笔画、不闭合、无填充面）：尾部左带边线 → A → 左凹口边 → 左翼刺 → 箭尖 → 右翼刺 → 右凹口边 → B → 尾部右带边线（尾部敞开无封口线，两线段在箭尖处折返成尖角）。样式由 plottingConfig 线配置控制，即纯线条勾勒的箭头。

锚定语义与「曲线SVG箭头子类型」一致：箭尖钉曲线终点；凹口顶点钉在**曲线上**（从终点沿弧长后退箭头长度处的实际点），箭头朝向沿锚线（弦）方向。

```
          T ← 箭尖（钉曲线终点）
         / \        tipAngle = ∠L T R（尖角度数）
        /   \
       L     R  ← 左右翼刺
       |\   /|
       | \ / |     tailAngle = 两凹口边张角（尾部度数）
       A  P  B  ← A/B 为带边线与凹口边的交点（共点衔接），P 为凹口顶点（钉曲线上）
       │  │  │
      左带边线  右带边线（宽度沿弧长渐缩，尾部敞开）
```

### xyzFuncOptions 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| arrowRatio | number | 箭头长度 = 箭尖→凹口顶点沿弧长的后退量 = 曲线点集包围盒对角线 × arrowRatio，缺省 0.25（非法值告警忽略） |
| tipAngle | number | **尖角度数**：箭尖 T 处两主边夹角 ∠LTR，取值范围 (0, 180)，缺省 65（非法值告警回落） |
| tailAngle | number | **尾角度数**：两凹口边（翼刺→凹口顶点 P）的张角，取值范围 (尖角, 180]，缺省 155；180 退化为普通三角箭头（无燕尾凹口）；≤尖角时告警并按 180 处理 |
| widthRatio | number | 箭尾带宽 = 弦长 h（箭尖→凹口顶点直线距离）× widthRatio，缺省 0.45 |
| widthEndRatio | number | 凹口处带宽 = 弦长 h × widthEndRatio，缺省 0.2（与 widthRatio 相等时等宽；带宽沿弧长在两者间线性渐缩） |
| tailRatio | number | 尾部长度 = 曲线点集包围盒对角线 × tailRatio（仅配置 svgTail 时生效），缺省 0.1（非法值告警回落） |
| showTailSegment | boolean | 是否显示**尾部 SVG 覆盖区间的带身段**（曲线起点→沿弧长 tailLength 处），缺省 false 隐藏（带身从 tailLength 弧长处起画；tailLength 超过曲线总长时带身整体不画） |
| svgTail | object | 可选。`{ svg, anchorPoints?, aspectRatio? }`：尾部 SVG 定制（缺省无尾饰、尾部敞开），字段语义与「曲线SVG箭头子类型」的 svgArrow 一致 |
| curveRatio | number | 透传 xyzBs3ComSpline：曲线曲率 0-1，缺省 0.3 |
| stepsNum | number | 透传 xyzBs3ComSpline：曲线步数，缺省 20 |

### 说明

- 翼刺深度由两角反解：`w = h·sin(尾角/2) / sin((尾角−尖角)/2)`，因此尾角必须大于尖角才会出现燕尾凹口
- 输出为单个 LineString feature（`__vtxf_tags: ['main']`），线宽/颜色由 plottingConfig 线样式控制；A/B 为带边线与同侧凹口边的真实交点，带边线精确截断于交点（共点衔接、无线条重叠）
- 本子类型**不支持 svgArrow 替换**（箭头形状即由尖角/尾角两个角度参数定义）；如需任意形状箭头请用「曲线SVG箭头子类型」的 svgArrow
- 尾部（曲线起点端）可选 `svgTail` SVG 定制：锚点0（衔接端）钉曲线上从起点沿弧长前进 tailLength 处、锚点1（外端）钉曲线起点——两个虚拟控制点刚好对应 SVG 的两个锚点；画法惯例同箭头（与曲线相接端朝左、外端朝右），水平尾饰建议 `svgTail.anchorPoints: [[0, 0.5], [1, 0.5]]`
- 尾部衔接处带身全宽 = 弦长 h × widthRatio（带身截断于 tailLength 弧长处），SVG 按此配宽可无缝衔接；SVG 解析失败告警一次，回落为无尾饰完整带身

### 示例

```javascript
const hollowArrow = new CzmNPointsPlotting();
hollowArrow.nPlottingType = '__builtin__/basic/xyzCurveHollowArrow';
hollowArrow.lbhs = [[116.30, 39.8, 0], [116.60, 40.0, 0], [116.90, 39.75, 0], [117.20, 39.95, 0]];

// 缺省参数（tip65/tail155/w0.45/w0.2，箭头长 = 对角线 × 0.25）
hollowArrow.xyzFuncOptions = {};

// 更尖锐的尖角 + 更深的燕尾凹口
hollowArrow.xyzFuncOptions = { tipAngle: 45, tailAngle: 110 };

// 等宽带身（无渐缩）+ 普通三角箭头（尾角 180 退化）
hollowArrow.xyzFuncOptions = { widthRatio: 0.3, widthEndRatio: 0.3, tailAngle: 180 };

// 尾部 SVG 定制（尾长 = 对角线 × tailRatio；带身从 SVG 衔接处起画，showTailSegment: true 显示被覆盖段）
hollowArrow.xyzFuncOptions = {
    tailRatio: 0.12,
    svgTail: {
        // 燕尾尾饰：接口边在左与带身相接，外端尖朝右（惯例同箭头：相接端朝左、外端朝右）
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">'
            + '<path d="M 0,8 L 55,8 L 100,20 L 55,32 L 0,32 Z" style="fill:#FF0000"/></svg>',
        anchorPoints: [[0, 0.5], [1, 0.5]],
    },
};
```

## plottingConfig 样式配置

`plottingConfig` 适用于所有标绘类对象（含 CzmNPointsPlotting、CzmPltSvg2Points 等），类型为 `Partial<CzmPlottingBase.PlottingConfigType>`，**只需设置要修改的字段**，未设置字段使用 `defaultPlottingConfig` 缺省值。颜色统一为 `[R, G, B, A]`，取值范围 0-1。

### 三层颜色/宽度/材质规则

对线、多边形外轮廓、填充面、点四类要素，属性按以下优先级生效：

1. **`override*`（覆盖）**：设置后无条件替换该类要素的对应属性，不管要素原来是什么值
2. **要素自带值**：标绘算法输出的要素 properties 自带的颜色/线宽（如 SVG 标绘解析出的颜色）
3. **`default*`（缺省）**：要素没有设置（或设置的颜色等于 `replaced*` 被视为未设置）时使用

**`replaced*`（替代）**：命中该颜色的要素属性视为「未设置」，转用 `default*`——用于把某个具体颜色当成「无颜色」处理的场景。

### 线（LineString / MultiLineString 要素）

| 字段 | 类型 | 缺省值 | 说明 |
|------|------|--------|------|
| showLine | boolean | true | 是否显示折线 |
| defaultLineColor | [R,G,B,A] | [1,1,1,1] | 折线默认颜色 |
| replacedLineColor | [R,G,B,A] \| null | null | 被替代的折线颜色（命中视为未设置，走 defaultLineColor） |
| overrideLineColor | [R,G,B,A] \| null | null | 折线覆盖颜色（无条件替换） |
| defaultLineWidth | number | 2 | 折线默认宽度（像素） |
| overrideLineWidth | number \| null | null | 折线覆盖宽度（像素，无条件替换） |
| defaultLineMaterialJson | object \| null | null | 折线默认材质 JSON（可用于渐变、纹理等高级材质） |
| overrideLineMaterialJson | object \| null | null | 折线覆盖材质 JSON（无条件替换） |

### 多边形外轮廓（Polygon / MultiPolygon 要素的描边）

| 字段 | 类型 | 缺省值 | 说明 |
|------|------|--------|------|
| showOutline | boolean | true | 是否显示外轮廓 |
| defaultOutlineColor | [R,G,B,A] | [1,1,1,1] | 外轮廓默认颜色 |
| replacedOutlineColor | [R,G,B,A] \| null | null | 被替代的外轮廓颜色（命中视为未设置） |
| overrideOutlineColor | [R,G,B,A] \| null | null | 外轮廓覆盖颜色（无条件替换） |
| defaultOutlineWidth | number | 2 | 外轮廓默认宽度（像素） |
| overrideOutlineWidth | number \| null | null | 外轮廓覆盖宽度（像素，无条件替换） |
| defaultOutlineMaterialJson | object \| null | null | 外轮廓默认材质 JSON |
| overrideOutlineMaterialJson | object \| null | null | 外轮廓覆盖材质 JSON（无条件替换） |

### 多边形填充面（Polygon / MultiPolygon 要素）

| 字段 | 类型 | 缺省值 | 说明 |
|------|------|--------|------|
| showFill | boolean | true | 是否显示填充面 |
| defaultFillColor | [R,G,B,A] | [1,1,1,0.6] | 填充面默认颜色（半透明白） |
| replacedFillColor | [R,G,B,A] \| null | null | 被替代的填充颜色（命中视为未设置） |
| overrideFillColor | [R,G,B,A] \| null | null | 填充面覆盖颜色（无条件替换） |
| defaultFillMaterialJson | object \| null | null | 填充面默认材质 JSON |
| overrideFillMaterialJson | object \| null | null | 填充面覆盖材质 JSON（无条件替换） |

### 点（Point / MultiPoint 要素）

| 字段 | 类型 | 缺省值 | 说明 |
|------|------|--------|------|
| showPoint | boolean | true | 是否显示点 |
| defaultPointColor | [R,G,B,A] | [1,1,1,1] | 点默认颜色 |
| replacedPointColor | [R,G,B,A] \| null | null | 被替代的点颜色（命中视为未设置） |
| overridePointColor | [R,G,B,A] \| null | null | 点覆盖颜色（无条件替换） |
| defaultPointSize | number | 6 | 点默认大小（像素） |
| overridePointSize | number \| null | null | 点覆盖大小（像素，无条件替换） |

### 高度与渲染通用

| 字段 | 类型 | 缺省值 | 说明 |
|------|------|--------|------|
| overrideHeight | number \| null | null | 覆盖所有点的高度（米） |
| overrideExtrudedHeight | number \| null | null | 覆盖所有点的拉伸高度（米） |
| depthTest | boolean | true | 是否深度测试；false 时物体始终显示在最前 |
| ground | boolean | false | 是否贴地（贴合地形表面） |
| zIndex | number | 0 | 渲染层级，数值越大越靠前 |

### plottingConfig 使用示例

```javascript
const curveSvgArrow = g_czmApps[0].createObjFromClass(CzmNPointsPlotting);
curveSvgArrow.nPlottingType = '__builtin__/basic/xyzCurveSvgArrow';
curveSvgArrow.lbhs = [[116.30, 39.8, 0], [116.60, 40.0, 0], [116.90, 39.75, 0], [117.20, 39.95, 0]];

curveSvgArrow.plottingConfig = {
    overrideLineColor: [1, 0.5, 0, 1],      // 曲线强制橙色（覆盖 SVG/算法自带颜色）
    overrideLineWidth: 4,                    // 曲线宽度 4 像素
    overrideFillColor: [1, 0, 0, 0.9],      // 填充面（如缺省三角箭头、SVG 面要素）强制红色
    overrideOutlineColor: [1, 1, 1, 1],     // 填充面外轮廓白色
    showPoint: false,                        // 隐藏控制点
    ground: true,                            // 贴地
};

// 恢复某个覆盖：把对应 override* 设回 null 即可
curveSvgArrow.plottingConfig = { ...curveSvgArrow.plottingConfig, overrideLineColor: null };
```

> 注意：
> - 文字型要素（SVG 内 `<text>`）颜色只由 SVG fill 决定（`useElementColor` 直显），`overridePointColor` 对其无效
> - SVG 箭头/标绘的颜色来自 SVG 自带样式（走第 2 层），设 `overrideLineColor`/`overrideFillColor` 可强制覆盖
> - `plottingConfig` 是 Partial 合并语义：每次赋值整体替换，建议基于现有值展开后再改单个字段
