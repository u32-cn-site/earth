# u32-earth 桥接指南

u32-earth 三维地球页面（Cesium，CzmEarth3DObj 对象体系）。

## ID短码（多实例时指定操作对象）

一个标签页 = 一个独立实例，各有 appInstanceId（UUID）。**ID短码 = appInstanceId 前 2 个字符**
（十六进制，不区分大小写），用于人和 AI 快速指代某个实例：

- 用户说「操作短码 a3 的页面」→ 在 `/bridge/api/pages` 名册中按 appInstanceId 前 2 字符匹配（不区分大小写）
- 唯一命中才发指令；命中 0 条或多条时列出全部候选（完整 ID/url/title）让用户重选，**禁止猜**
- 发指令始终用完整 appInstanceId，短码只用于挑选

## 页面结构（截图与 DOM 操作前必读）

u32-earth 页面 = 一个全屏的「三维地球窗口」+ 叠在其上的「页面 UI」两部分：

- 三维地球窗口：Cesium WebGL canvas，占满视口，地球/实体/标绘都渲染在这里
- 页面 UI：DOM 元素（工具栏/图层面板/桥接弹窗等），浮在三维地球窗口上方
- 截图时注意区分：只截三维地球窗口的图不含页面 UI；整页截图才是两者合成的完整画面

## runScript 约定

- 注入上下文变量：`app`（U32EarthApp 实例，`.sceneTree` 场景树 / `.viewer` Cesium Viewer）、`Cesium`（Cesium 全局）、`bridge = { base, appInstanceId, screenshots: BridgeScreenshotHelpers（截图方法: screenshot3dEarthWindow/screenshotWholePage/screenshotScreenByUserAuth） }`；截图方法返回 `{ path }`（本地文件路径），直接读取该文件查看图像
- 脚本包在 async 函数内，可直接 await；需显式 return 结果（不 return 则 result=null）
- 结果 JSON 序列化回传（不可序列化降级 String）；每次回包附带 context（相机经纬度/朝向、对象计数、耗时ms）
- 语法/执行错误原样回 error（含脚本内行号，sourceURL=u32-bridge-script），可据此自修；执行超 10s 回包附 warning

## 自查手段（遇到本文档未覆盖的能力时）

- `return Object.keys(app)` / `return Object.getOwnPropertyNames(Object.getPrototypeOf(app.sceneTree))`
- `return fn.toString()` 看函数签名
- `return app.sceneTree.getRootJson()` 看现有对象的序列化结构（照抄改参数）

## 行为守则（必须遵守）

- 创建对象/建场景树节点一律用 `app.sceneTree.createObjLeaf(parentItem, typeName, label)`：
  一步完成「按 typeName 创建对象 + 托管 + 挂场景树」（内部走 createObjFromClass 并设 _owner，
  销毁对称只走 removeItem / removeItemByObjId）。用户提建对象要求时优先使用它；
  拿对象实例设属性用 `app.czmEarth3DApp.objsManager.getObjById(item.obj.id)`。
- `createObjFromClass` 也可单独创建对象，但**不显示在场景树**（不挂树就不可见、不随场景保存），
  除非用户有特殊需求，禁止使用。
- `importNodeJson` / setProps 仅用于用户明确要求序列化/反序列化（存取 JSON）的场景，
  **禁止用来操控场景树和创建对象**；此时必须提示用户：部分属性（回调/子对象/引用等内存态）
  无法用 JSON 表达，序列化会丢失。
- 操控对象一律使用对象的 API 文档（同版本权威），照文档的方法/属性逐个调用。
- 对象类型逐属性文档取法（运行时 fetch，版本权威）：

  ```js
  const cls = czm_earth3d_2025.czm_earth3d_core.CzmEarth3DObj;
  const meta = cls.objTypes['CzmPolyline'].meta;  // docUrl 指向该类型逐属性文档（docs/ai/objs/<类名>.md）
  return await (await fetch(new URL(meta.docUrl, location.href))).text();  // 先跑这条看文档再建对象
  ```

- 文档里的函数/属性调用前先检测存在：`'方法名' in obj`、`typeof obj.方法 === 'function'`，不存在再找文档，不臆测
- 相机对象在 `app.czmEarth3DApp.camera`（不在桥接的 app 上，app.getCameraInfo 不存在）；每笔回包 context.camera
  已带经纬度/朝向/高度，多数场景无需再调相机 API。确需操作时用自带 API：
  `getCameraInfo()` 返回 `{lbh, hpr}`；flyTo 用 `hpr:[h,p,r]`，不是 pitch。
- 相机/app 层文档取法（经 core 脚本实际加载路径拼接，版本/部署无关；jsPath.dir 末尾无 '/' 必须补上，
  否则 URL 相对解析会丢掉最后一段；app 层文档不在对象注册表 meta.docUrl 覆盖不到。先读入口 README，
  内含 U32EarthApp→CzmEarth3DApp→CzmViewer→camera 层次图与各层获取路径）：

  ```js
  const cls = czm_earth3d_2025.czm_earth3d_core.CzmEarth3DObj;
  return await (await fetch(new URL('docs/ai/app/README.md', cls.jsPath.dir + '/'))).text();
  ```

  同目录还有 CzmEarth3DApp.md / CzmEarth3DCamera.md / CzmViewer.md。
- 确认自带 API 实现不了，才允许直接调 Cesium 的 viewer.camera

## 配方

### 配方① 建三维折线（createObjLeaf 一键建对象+挂树，正规路径）

```js
const parent = app.sceneTree.rootItem.children.value[0] ?? app.sceneTree.rootItem;
const item = app.sceneTree.createObjLeaf(parent, 'CzmPolyline', '示例折线');  // 建对象+托管+挂树
const obj = app.czmEarth3DApp.objsManager.getObjById(item.obj.id);            // 拿对象实例
obj.lbhs = [[116.0,39.0,0],[116.1,39.1,0]];                                   // 属性照该类型文档逐个设
obj.width = 3;
obj.color = [1, 0.6, 0, 1];
obj.ground = true;
return item.obj.id;
```

其他 typeName（CzmPoint/CzmPolygon/CzmTileset…）同理；属性键与取值先查该类型的逐属性文档（见行为守则的文档取法）。

### 配方② 截图（内置方法，一行调用即回 { path } 本地文件路径，直接读取该文件看图自查；按截取范围三选一，方法名即范围）

```js
return await bridge.screenshots.screenshot3dEarthWindow(1280);  // 只截三维地球窗口（不含页面 UI），准确且无需用户操作
return await bridge.screenshots.screenshotWholePage();           // 截整页 = 页面 UI + 三维地球窗口（页面内合成，无需用户操作，CSS 还原可能有偏差）
return await bridge.screenshots.screenshotScreenByUserAuth();    // 截当前页面画面（像素级最准含一切 UI，需用户点一次浏览器授权确认）
```

选择建议：只要三维地球画面用 screenshot3dEarthWindow；要完整页面画面先 screenshotWholePage，确认还原不准再用 screenshotScreenByUserAuth（提示用户点一下授权确认）。

### 配方③ 删除对象（按建对象时返回的 obj id 整棵移除并销毁；未找到返回 false）

```js
return app.sceneTree.removeItemByObjId('要删的obj id');
```

守则：挂到场景树上的对象（场景树创建/importNodeJson 恢复）由场景树托管，禁止直接 `czmEarth3DApp.destroyObj` 销毁（owner 不匹配会抛错），必须通过 `sceneTree.removeItem` / `sceneTree.removeItemByObjId` 销毁；仅 AI 自行创建且未挂树的对象可直接 `destroyObj`。
