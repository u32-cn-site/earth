# CzmEarth3DApp的组织关系图

## 核心类：CzmEarth3DApp

CzmEarth3DApp 是整个三维地球应用的核心类，它采用了外观模式和组合模式来封装 Cesium API，提供了统一的接口来管理三维地球应用的各种功能。

## CzmEarth3DApp的组织关系图

```mermaid
graph LR
    A["app(CzmEarth3DApp)"]
    B["czmViewer(CzmViewer)"]
    C["internalObjsManager(CzmEarth3DObjsManager)"]
    D["objsManager(CzmEarth3DObjsManager)"]
    E["pickingManager(PickingManager)"]
    F["interaction(CzmInteraction)"]
    G["dynamicStrManager(DynamicStrManager)"]
    
    A ---> B
    A ---> C
    A ---> D
    A ---> E
    A ---> F
    A ---> G
```

```mermaid
graph LR
    A["czmViewer(CzmViewer)"] --> B["viewer(Cesium.Viewer)"]
    A --> C["camera(CzmEarth3DCamera)"]
```

```mermaid
graph LR
    A["internalObjsManager(CzmEarth3DObjsManager)"] --> B["objsMap(Map<CzmEarth3DObj, CzmEarth3DObjWrapper>)"]
    A --> C["objsChanged(Event)"]
```

```mermaid
graph LR
    A["objsManager(CzmEarth3DObjsManager)"] --> B["objsMap(Map<string, CzmEarth3DObj>)"]
```

```mermaid
graph LR
    A["pickingManager(PickingManager)"]
    B["czmPickingManager(CzmPickingManager)"]
    C["geoPickingManager(GeoPickingManager)"]
    
    A ---> B
    A ---> C
```

```mermaid
graph LR
    A["interaction(CzmInteraction)"] --> B["channelActionsMap({[k: string]: CzmAction[]})"]
    A --> C["actions(CzmAction[])"]
```

```mermaid
graph LR
    A["dynamicStrManager(DynamicStrManager)"] --> B["envsMap({[k: string]: string})"]
    A --> C["envsMapChanged(Event)"]
```

## 组织关系图的注意点
- app这里只带CzmEarth3DApp的实例，但实际使用中不一定是这个名字
- app.czmViewer的类型CzmViewer是CzmEarth3D的类，不是Cesium的类
- app.czmViewer.viewer是Cesium的Viewer类的实例，也就是说app.czmViewer.viewer.xxx调用的都是Cesium的方法，要查Cesium的文档。
- CzmEarth3D中有的属性或者变量名和Cesium里会有重复，要注意区分。他们不是一个类。比如app.czmViewer.camera和app.czmViewer.viewer.camera是两个不同的类，一个是CzmEarth3DCamera，一个是Cesium的Camera类。

## 关于快捷方式
此外，为了编码上的方便，CzmEarth3DApp中会有很多快捷方式。例如：
- app.camera 是 app.czmViewer.camera 的快捷方式
- app.viewer 是 app.czmViewer.viewer 的快捷方式

## 关于内部对象
内部对象是实现类或者函数的内部功能而增加的，并非给用户直接使用。例如：
- app.internalObjsManager 是 CzmEarth3DApp 类的一个属性，它是 CzmEarth3DObjsManager 类的实例，用于管理 CzmEarth3DObj 类的对象。
- app.imageriesManager 是 CzmEarth3DApp 类内部用来管理影像的工具，用户不要使用
- app.imageLabelsManager 是 CzmEarth3DApp 类内部用来管理影像标签的工具，用户不要使用

