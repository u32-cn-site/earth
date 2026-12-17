# CzmLodModel

## 概述

CzmLodModel是CzmEarth3DObj的派生类,用于在3D地球场景中创建和管理多级LOD(Level of Detail)模型。该图元根据相机与模型的视距范围,动态显示不同的子模型,适用于需要在不同观察距离下展示不同细节层次的场景。

主要特性:
- 根据相机距离自动切换显示的子模型
- 支持多个子模型同时显示(视距分段重叠区域)
- 配置化的子模型创建和属性设置(通过setObjProps)
- 自动计算和管理视距范围
- 支持位置(lbh)、旋转(hpr)属性同步到子模型
- 支持拾取事件转发

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制整个LOD模型是否可见。当为false时,所有子模型都会被隐藏
- **事件**: showChanged

### lbh
- **类型**: [number, number, number] | null
- **默认值**: null
- **描述**: LOD模型的位置坐标 [经度, 纬度, 高度]。会同步到支持lbh属性的子模型。设置为null时子模型不会有位置
- **事件**: lbhChanged

### hpr
- **类型**: [number, number, number]
- **默认值**: [0, 0, 0]
- **描述**: LOD模型的旋转角度 [航向(heading), 俯仰(pitch), 翻滚(roll)],单位为度。会同步到支持hpr属性的子模型(如CzmModelPrimitive)。不支持hpr的子模型(如CzmBillboard、CzmPoint)会自动跳过
- **事件**: hprChanged

### viewDistance
- **类型**: number | null
- **默认值**: null
- **描述**: flyTo的目标视距(相机到lbh位置的距离,单位米)。为flyTo方法提供默认视距。为null时,flyTo将使用相机当前到目标的距离(即仅转向并对准目标,不改变距离)
- **事件**: viewDistanceChanged

### viewDistancesConfig
- **类型**: CzmLodModel.ViewDistancesConfig
- **默认值**: defaultViewDistanceConfig(内置三段默认配置,见下)
- **描述**: LOD视距分段配置数组。每个分段指定一个视距范围和对应的子模型类型及属性。多个分段的视距范围可以重叠,重叠区域内会同时显示对应的多个子模型,实现平滑过渡。配置变化时会自动重建所有子模型
- **事件**: viewDistancesConfigChanged

### defaultViewDistanceConfig
- **类型**: Readonly<CzmLodModel.ViewDistancesConfig>
- **访问**: 只读(静态属性 `CzmLodModel.defaultViewDistanceConfig` 和实例 getter 均可)
- **描述**: 内置的默认视距分段模板,已通过 `Object.freeze` 冻结。作为 `viewDistancesConfig` 的初始值,亦可作为参考模板使用。包含三段:
  - 近距离 `[0, 20000]` 米:显示 `CzmModelPrimitive`,加载 Cesium Air glb 示例模型,启用 `minimumPixelSize: 60` 和 `UNLIT` 无光照自定义着色器
  - 中距离 `[20000, 200000000]` 米:显示 `CzmBillboard`,使用 `airplane.svg` 图标,水平/垂直锚点均居中
  - 远距离 `[200000000, +∞]` 米:显示 `CzmPoint`,`pixelSize: 2` 的小白点

### allowPicking
- **类型**: boolean
- **默认值**: true
- **描述**: 控制LOD模型是否可被拾取(继承自基类)。会同步到子模型的allowPicking属性
- **事件**: allowPickingChanged

### pickedEvent
- **类型**: Event<[CzmBasePickedObj]>
- **描述**: 拾取事件(继承自基类)。当任意子模型被拾取时,会通过此事件转发拾取信息

## 类型定义

```typescript
/**
 * LOD视距分段配置
 */
type ViewDistanceSegmentConfig = {
    /**
     * 视距范围 [最小距离, 最大距离],单位为米
     * 多个分段可以重叠,重叠区域会同时显示对应的子模型
     */
    viewDistanceRange: [number, number]

    /**
     * 子模型类型(必须是已注册的图元类型名称,如 'CzmModelPrimitive', 'CzmBillboard' 等)
     */
    modelType: string

    /**
     * 子模型属性配置(通过 setObjProps 设置)
     */
    modelProps?: { [k: string]: any }
}

/**
 * 完整的LOD配置(视距分段数组)
 */
type ViewDistancesConfig = ViewDistanceSegmentConfig[]
```

## 内部组件

### impl
- **类型**: CzmLodModelImpl
- **描述**: 实现层对象,管理所有LOD子模型的生命周期。使用ObjResettingWithEvent监听配置变化,当配置数组变化时自动销毁旧子模型集合并创建新的

### lodSubModels
- **类型**: LodSubModel[]
- **描述**: 当前激活的LOD子模型包装器数组。每个LodSubModel管理单个子模型的创建、视距计算、属性同步和可见性控制

## 特殊功能
- 多级LOD切换: 根据相机距离自动切换不同细节的子模型
- 重叠过渡区域: 支持视距分段重叠,实现平滑过渡(多个子模型同时显示)
- 配置化子模型: 支持任意已注册的图元类型作为子模型
- 属性同步: 自动同步位置(lbh)、旋转(hpr)、显示状态(show)、拾取权限(allowPicking)到子模型
- 拾取转发: 子模型的拾取事件会自动转发到CzmLodModel

## 方法

### flyTo(options?)
- **描述**: 飞行到LOD模型位置。使用lbh作为目标位置,通过camera.pointFlyTo实现
- **参数**:
  - `options.viewDistance` (number?, 本次调用视距,覆盖属性viewDistance)
  - `options.viewDistanceRatio` (number?=1, 视距比例)
  - `options.duration` (number?=1000, 飞行时间,毫秒)
- **返回**: CzmFlyToPromiseType | null - 飞行Promise,可用于监听完成或取消飞行;lbh未设置时返回null
- **视距优先级**: options.viewDistance > 属性 viewDistance > pointFlyTo默认(相机当前距离)
- **示例**:
```javascript
lodModel.lbh = [116.39, 39.9, 100];
lodModel.viewDistance = 1000;            // 设置默认视距
lodModel.flyTo();                         // 用1000米视距飞行
lodModel.flyTo({ viewDistance: 2000 });   // 临时用2000米视距
lodModel.flyTo({ duration: 2000 });       // 用属性视距,飞行2秒

// 监听飞行完成
await lodModel.flyTo();

// 中途取消
const p = lodModel.flyTo();
p.vtxfCancel();
```

### setModelByUrl(url)
- **描述**: 快捷方法,通过一个模型 URL 快速设置为"近距离 3D 模型 + 远距离点"的两段 LOD 配置。会**整体覆盖**当前 `viewDistancesConfig`
- **参数**:
  - `url` (string, 必填):3D 模型资源地址(通常是 `.glb`)
- **生成配置**:
  - 近距离 `[0, 1000]` 米:`CzmModelPrimitive` 加载指定 `url`
  - 远距离 `[1000, +∞]` 米:`CzmPoint`,`pixelSize: 2` 的小白点
- **示例**:
```javascript
lodModel.setModelByUrl('${U32EarthOfficialAssetsDir}/default/gltfs/mltr/DaoDan.glb');
```

### setLbhByMovingEditor()
- **描述**: 将当前对象附加到 `MovingEditor`(应用级单例编辑器),启用交互式拖动以设置 `lbh`。适合已有位置、需要在场景中拖动微调的场景
- **返回**: MovingEditor 的附加句柄(可用于后续解除附加)
- **示例**:
```javascript
lodModel.lbh = [116.39, 39.9, 100];
lodModel.setLbhByMovingEditor(); // 之后可在场景中拖动 LOD 模型
```

### setLbhByPointPicker()
- **描述**: 将当前对象附加到 `PointPicker`(应用级单例编辑器),启用单击拾取以设置 `lbh`。适合尚未确定位置、需要在地图上单击选点的场景
- **返回**: PointPicker 的附加句柄(可用于后续解除附加)
- **示例**:
```javascript
lodModel.setLbhByPointPicker(); // 单击地面/地球任意位置以设置 lbh
```

## 使用示例

```javascript
// 创建LOD模型
// g_czmApps[0]是全局变量,随时可以使用
// czm_earth3d_2025是引入js库后就会有的全局变量
const lodModel = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmLodModel);

// 设置位置和旋转
lodModel.lbh = [116.39, 39.9, 100];
lodModel.hpr = [0, 45, 0]; // 俯仰45度

// 配置三级LOD分段(含重叠过渡区域)
lodModel.viewDistancesConfig = [
    {
        // 近距离(0-5000米): 显示精细3D模型
        viewDistanceRange: [0, 5000],
        modelType: 'CzmModelPrimitive',
        modelProps: {
            url: '${U32EarthOfficialAssetsDir}/default/gltfs/mltr/DaoDan.glb',
            heightReference: Cesium.HeightReference.NONE,
            fromGltfAsyncOptions: { minimumPixelSize: 128 },
        }
    },
    {
        // 中距离(4000-20000米): 显示图标
        // 与近距离重叠4000-5000米,此区间同时显示模型和图标
        viewDistanceRange: [4000, 20000],
        modelType: 'CzmBillboard',
        modelProps: {
            image: '${CzmEarth3DAssets}/images/icons/location_small.png',
            scale: 1.5,
            color: [1, 1, 0, 1],
        }
    },
    {
        // 远距离(18000-100000米): 显示点
        // 与中距离重叠18000-20000米,此区间同时显示图标和点
        viewDistanceRange: [18000, 100000],
        modelType: 'CzmPoint',
        modelProps: {
            pixelSize: 20,
            color: [1, 0, 0, 1],
            outlineColor: [0, 0, 0, 1],
            outlineWidth: 2,
        }
    },
];

// 监听拾取事件
lodModel.pickedEvent.on((pickedObj) => {
    console.log('LOD模型被拾取:', pickedObj);
});
```

### 快捷方法示例

```javascript
// 一键用 URL 设置(近距模型 + 远距点)
lodModel.setModelByUrl('${U32EarthOfficialAssetsDir}/default/gltfs/mltr/DaoDan.glb');

// 交互式设置位置
lodModel.setLbhByPointPicker();  // 单击地图拾取位置
lodModel.setLbhByMovingEditor(); // 场景中拖动移动位置

// 使用内置默认三段模板(等价于不设置 viewDistancesConfig)
lodModel.viewDistancesConfig = CzmLodModel.defaultViewDistanceConfig;
```
