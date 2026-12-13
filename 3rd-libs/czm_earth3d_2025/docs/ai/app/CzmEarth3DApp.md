# CzmEarth3DApp

> **层次定位**：引擎核心类，位于 `app.czmEarth3DApp`（app 即桥接注入的 U32EarthApp 业务层）。
> 相机在其 `.camera`（= `.czmViewer.camera`，同一实例），原生 Cesium 在 `.viewer`。
> 完整层次图与获取路径见 [README.md](README.md)。

## 概述
CzmEarth3DApp 是整个 Cesium 地球 3D 应用核心类，负责管理和协调应用中的所有组件和功能。提供创建和管理 3D 地球场景、地图对象、交互事件等的统一接口。

继承自 `Destroyable` 类，使用外观模式和组合模式封装 Cesium API。

## 属性

### debug
- **类型**: boolean
- **默认值**: false
- **描述**: 调试模式标志，控制应用是否处于调试模式。调试模式下会输出更多日志信息，并显示调试相关的UI元素
- **事件**: debugChanged

### createOptions
- **类型**: CzmEarth3DAppCreateOptions
- **描述**: 获取创建应用实例时提供的配置选项

### owner
- **类型**: any
- **描述**: 所有者对象，用于在应用内部引用外部对象

### dynamicStrManager
- **类型**: DynamicStrManager
- **描述**: 动态字符串管理器，管理应用中的动态字符串

### pasteCommand
- **类型**: PasteCommand
- **描述**: 粘贴命令处理器，处理粘贴操作

### originCzmViewer
- **类型**: Cesium.Viewer | null
- **描述**: 原始 Cesium 查看器实例

### container
- **类型**: HTMLDivElement
- **描述**: 地图容器，地图的所有内容都绘制在这个容器中

### czmViewer
- **类型**: CzmViewer
- **描述**: Cesium 查看器包装器，提供更高级的功能和简化的接口

### viewer
- **类型**: Cesium.Viewer
- **描述**: 原始 Cesium 查看器实例，可直接使用 Cesium API 进行操作

### cursorsManager
- **类型**: CzmCursorsManager
- **描述**: 光标管理器，管理应用中的光标样式和行为

### internalObjsManager
- **类型**: CzmEarth3DObjsManager
- **描述**: 地图对象管理器（内部使用），普通用户严禁使用

### pickingManager
- **类型**: PickingManager
- **描述**: 拾取管理器（内部对象），用户不要使用

### interaction
- **类型**: CzmInteraction
- **描述**: 交互管理器（内部类），实现用户交互

### hoverManager
- **类型**: HoverManager
- **描述**: 悬停管理器（内部对象），用户不要使用

### camera
- **类型**: CzmEarth3DCamera
- **描述**: 相机管理器，提供相机控制和视角切换功能（= `czmViewer.camera` 同一实例；详见 [CzmEarth3DCamera.md](CzmEarth3DCamera.md)）

### objsManager
- **类型**: CzmEarthAppObjsManager
- **描述**: 应用对象管理器，管理用户创建的应用对象

### czmGroundPrimitivesManager
- **类型**: CzmGroundPrimitivesManager
- **描述**: 地面图元管理器，管理应用中的地面图元对象

### sceneTree
- **类型**: SceneTree
- **描述**: 场景树管理器

### jsPath
- **类型**: object
- **描述**: JS 文件路径信息

### builtinResources
- **类型**: object
- **描述**: 内置资源，包含图标、图片、视频、模型等

### defaultsInLocalStorage
- **类型**: CzmEarth3DObj.PresetsType
- **描述**: 本地存储中的默认配置

### historyObjs
- **类型**: CzmEarth3DObj[]
- **描述**: 最近创建的对象列表（按创建时间倒序，最多保留24个）。每次通过 createObjFromClass 创建对象时，该对象会被添加到列表头部。已销毁的对象不会从列表中移除。
- **简写**: `hs`（与 historyObjs 等价）
- **示例**:
  ```typescript
  // 获取最近创建的对象列表
  var objs = g_czmApps[0].historyObjs
  // 获取最近创建的第一个对象
  var lastObj = g_czmApps[0].hs[0]
  ```

## 方法

### createObjFromClass(Class, options?)
- **参数**:
  - Class: (new (options: CzmEarth3DObj.CreateOptions) => T) | string - 要创建的对象类或类名
  - options: CzmEarth3DObj.CreateOptions (可选) - 创建对象的选项
- **返回值**: T - 返回创建的对象实例
- **描述**: 根据指定的类和选项创建地图对象
- **示例**:
  ```typescript
  // 创建一个标签对象
  const label = app.createObjFromClass(CzmCustomLabel);
  label.lbh = [116.39, 39.9, 100];

  // 创建一个多边形对象
  const polygon = app.createObjFromClass(CzmPolygon);
  polygon.lbhs = [[116.39, 39.9, 100], [116.40, 39.9, 100]]
  ```

### destroyObj(obj)
- **参数**:
  - obj: CzmEarth3DObj - 要销毁的对象实例
- **返回值**: void
- **描述**: 销毁指定的地图对象，释放相关资源
- **示例**:
  ```typescript
  // 销毁一个标签对象
  app.destroyObj(label);

  // 销毁一个多边形对象
  app.destroyObj(polygon);
  ```

### registerAppObjClass(appObjName, appClass, ...args)
- **参数**:
  - appObjName: string - 应用对象名称
  - appClass: new (options: CzmEarth3DApp, ...args: any[]) => Destroyable - 应用对象类
  - args: any[] - 构造函数参数
- **返回值**: void
- **描述**: 静态方法，注册应用对象类

## 类型定义

```typescript
export type CzmEarth3DAppCreateOptions = {
    container?: HTMLDivElement | string;      // 地图容器
    czmViewer?: Cesium.Viewer;                // Cesium查看器实例
    owner?: any;                              // 所有者对象
    viewerConstructorOptions?: Cesium.Viewer.ConstructorOptions; // Cesium查看器构造选项
    viewerCreateFunc?: (container: HTMLDivElement, options?: {
        viewerConstructorOptions?: Cesium.Viewer.ConstructorOptions;
    }) => Cesium.Viewer;                      // 自定义查看器创建函数
}
```

## 静态属性

### instances
- **类型**: CzmEarth3DApp[]
- **描述**: 所有 CzmEarth3DApp 实例的数组

## 使用示例

### 创建对象
```typescript
const circle = app.createObjFromClass(CzmPltCircle);
circle.computedInfo = {
    xyz_center: [116.39, 39.9, 0],
    radius: 1000
}

const label = app.createObjFromClass(CzmCustomLabel);
label.lbh = [116.39, 39.9, 100];
```

### 使用相机功能
```typescript
app.camera.flyTo({
  lbh: [116.39, 39.9, 1000],
  hpr: [0, -45, 0],
  duration: 3000
});
```

### 销毁对象
```typescript
app.destroyObj(circle);
```

### 内置资源
```typescript
// 获取内置的GLTF模型URL等资源
const modelUrl = app.builtinResources.gltfs.CesiumAir.url;
```
