# CzmEarth3D AI操作指南

## 前置条件

- 通过浏览器控制台执行脚本操作CzmEarth3D
- 样例数据：[CzmEarth3DAssets资源目录](../../CzmEarth3DAssets/index.md)
- 若需创建新的HTML页面：[HTML页面模板](misc/html-template.md)

## 全局变量

```javascript
// 获取所有CzmEarth3D中的类（前缀不可省略）
var { CzmLabel, CzmPoint } = czm_earth3d_2025.czm_earth3d_core

// CzmEarth3DApp实例（推荐用这个，代码最简洁）
g_czmApps[0]
// 等同于 czm_earth3d_2025.czm_earth3d_core.CzmEarth3DApp.instances[0]
```

## 核心操作流程

### 1. 查询图元对象类型（必须先执行！）

图元对象类型是动态的，每个版本不同，会持续增加和修改。**执行任何图元操作前必须先调用此方法**。

```javascript
// 获取所有当前可用的图元对象类型列表（返回字符串）
czm_earth3d_2025.czm_earth3d_core.CzmEarth3DObj.getObjTypesInfo()
```

获取不到时，暂停后续操作并告知用户。

#### 选型提示

- **批量数据用带`s`的类**：`CzmPoints`/`CzmPolylines`/`CzmPolygons`/`CzmLabels`/`CzmBillboards`，WebGL批次绘制，性能远优于逐个创建
- **标牌优先用`CzmCustomLabel`**：HTML标牌，支持富文本。`CzmLabel`是Cesium原生文字（模糊）、`CzmBillboard`是Cesium原生图片（模糊）、`CzmImageLabel`是图片标牌
- 按关键字识别类型：`Model`/`Tileset`/`Primitive`→模型，`Path`→路径，`Measurement`→测量，`Plt`/`Plotting`→标绘，`Fog`/`Rain`/`Snow`→天气效果，`Imagery`/`Terrain`→底图

### 2. 获取单个类型的文档

文档路径不固定，需动态拼接：

```javascript
var docPath = g_czmApps[0].jsPath.dir + '/docs/ai/objs/' + className + '.md'
// 例如: http://localhost:24130/docs/ai/objs/CzmPoint.md
```

### 3. 创建对象

```javascript
var { CzmLabel } = czm_earth3d_2025.czm_earth3d_core
var label = g_czmApps[0].createObjFromClass(CzmLabel, {
    id: 'label_ai',     // 可选，建议不设置让系统默认生成
    tags: ['ai'],        // 可选，AI创建的对象建议添加标签'ai'，方便管理
    name: 'label_ai',    // 可选，建议不设置让系统默认生成
})
```

options中**只有**id/tags/name三个属性，图元对象的其他属性不能在这里设置。

### 4. 应用预设（可选）

部分对象内置了预设，可快速配置常用属性。详见 [预设(Preset)使用说明](misc/preset.md)。

```javascript
// 示例：用预设创建天地图影像
var { CzmImagery } = czm_earth3d_2025.czm_earth3d_core
var imagery = g_czmApps[0].createObjFromClass(CzmImagery)
imagery.setPreset(imagery.presets.tianditu_mercator)
```

### 5. 销毁对象

```javascript
g_czmApps[0].destroyObj(label)
```

### 6. 对象管理

```javascript
var mgr = g_czmApps[0].objsManager

mgr.getObjsListInfo()                // 所有对象列表信息（字符串）
mgr.getAllObjs()                     // 所有对象实例数组
mgr.getObjById('label_ai')           // 按ID获取
mgr.getObjsByTags(['ai'])            // 按标签获取
g_czmApps[0].historyObjs            // 最近创建的对象（倒序，最多24个）
g_czmApps[0].hs                     // historyObjs的简写
```

注意：`internalObjsManager`是内部对象管理器，禁止使用。

## 相机操作

```javascript
// 飞入目标点
g_czmApps[0].camera.flyTo({
    lbh: [116.39, 39.9, 0],       // 目标点[经度, 纬度, 高度]，lbh是观察目标！不是相机位置！viewDistance为0时才等同于相机位置
    hpr: [0, -45, 0],             // [heading摇头, pitch俯仰, roll翻滚]，heading:0北90东，pitch:0水平/-90俯视/+90仰视
    viewDistance: 100000,          // 相机到目标点距离（米），0=相机位于目标点
    duration: 3000,                // 毫秒
})
```

**注意**：这是CzmEarth3D的相机方法，和Cesium的flyTo参数不同！详见[CzmEarth3DCamera](app/CzmEarth3DCamera.md)

图元对象本身通常也有`flyTo()`方法。

## 重要类参考文档

| 全局访问方式 | 文档 |
|---|---|
| `g_czmApps[0]` | [CzmEarth3DApp](app/CzmEarth3DApp.md) |
| `g_czmApps[0].camera` | [CzmEarth3DCamera](app/CzmEarth3DCamera.md) |
| `g_czmApps[0].czmViewer` | [CzmViewer](app/CzmViewer.md) |

- `g_czmApps[0].viewer` 是 Cesium.Viewer（尽量不用，用 `g_czmApps[0].czmViewer` 替代）
- `g_czmApps[0].czmViewer` 是 CzmEarth3D 封装的 Viewer 管理类（注意和 Cesium.Viewer 区分）

## 注意事项

- 你写的脚本中调用的函数和属性，必须找到依据(从文档获取)，禁止胡编乱造！找不到合适的函数或属性时，暂停任务并告知用户
- 禁止未经同意直接使用Cesium的API，优先使用CzmEarth3D的API
- CzmEarth3DObj对象**禁止用new创建**，只能通过`createObjFromClass()`创建
- CzmEarth3DObj对象**禁止用destroy()销毁**，只能通过`destroyObj()`销毁
- 下划线`_`开头的属性和方法是私有的，禁止使用
- 图元对象(场景中已实例化的对象) vs 图元对象类型(CzmEarth3DObj的派生类)，注意区分
- 用户提到的"对象/图元对象"，默认指CzmEarth3DObj对象
