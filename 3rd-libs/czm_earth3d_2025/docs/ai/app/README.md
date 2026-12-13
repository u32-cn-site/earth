# u32-earth App 层文档入口

## 层次结构

```
app : U32EarthApp（桥接注入的业务层，u32-earth 项目）
 └─ .czmEarth3DApp : CzmEarth3DApp          → 详见 CzmEarth3DApp.md
     ├─ .camera : CzmEarth3DCamera          → 详见 CzmEarth3DCamera.md
     │    （同一实例 = czmViewer.camera，两处引用等价）
     ├─ .czmViewer : CzmViewer              → 详见 CzmViewer.md
     │    └─ .viewer : Cesium.Viewer（原生）
     └─ .viewer : Cesium.Viewer（直达原生的快捷属性）
```

## 各层获取路径（runScript 上下文里怎么拿）

| 能力 | 路径 |
|---|---|
| 相机 | `app.czmEarth3DApp.camera` |
| 原生 Cesium | `app.czmEarth3DApp.viewer`（或 `.czmViewer.viewer`） |
| 场景树 | `app.sceneTree`（u32-earth 业务层） |
| 引擎核心 | `app.czmEarth3DApp` |

## 桥接上下文速查

- 桥接注入的 `app` 是 **U32EarthApp**（业务层），不是 CzmEarth3DApp——引擎能力（相机/对象管理/Cesium）先下钻 `.czmEarth3DApp`
- U32EarthApp 常用公开成员：`czmEarth3DApp`（引擎核心）、`sceneTree`（场景树：`getRootJson`/`loadJson`/`importNodeJson`/`removeItemByObjId`/`rootItem`）、`sceneDirty`（脏标记）、`saveScene`/`loadScene`/`newScene`（场景文件）
- 每笔回包 `context.camera` 已带经纬度/朝向/高度，读相机状态优先用它，多数场景无需再调相机 API
- `viewer` 逃生口：仅当 CzmEarth3DCamera / CzmViewer API 确实覆盖不到，才直接用原生 Cesium.Viewer

## 文档清单（同目录）

- [CzmEarth3DApp.md](CzmEarth3DApp.md) — 引擎核心：对象创建/销毁、相机、交互
- [CzmEarth3DCamera.md](CzmEarth3DCamera.md) — 相机：getCameraInfo / flyTo
- [CzmViewer.md](CzmViewer.md) — Cesium 封装层：原生 viewer、地形、影像
