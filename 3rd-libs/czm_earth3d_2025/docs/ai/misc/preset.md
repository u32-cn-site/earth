# 预设(Preset)使用说明

预设是一组预定义的属性配置，可快速应用到图元对象上。

## 预设结构

预设包含以下字段：

- `type` - 预设类型：
  - `'object'`：直接属性赋值，`obj` 中的键值对会批量赋给对象对应属性（最常见）
  - `'function'`：执行自定义函数（较少见）
- `name` / `description` - 名称和描述
- `obj` - `type` 为 `'object'` 时存在，包含要设置的属性键值对
- `func` - `type` 为 `'function'` 时存在，待执行的函数

## 如何判断一个类是否有预设

```javascript
var { CzmImagery } = czm_earth3d_2025.czm_earth3d_core
// 有预设的类会有静态 presets 属性
console.log(Object.keys(CzmImagery.presets)) // 返回预设名数组，没有预设则为空
```

## 使用方法

通过 `setPreset` 方法应用预设：

```javascript
var { CzmImagery } = czm_earth3d_2025.czm_earth3d_core
var imagery = g_czmApps[0].createObjFromClass(CzmImagery)
imagery.setPreset(imagery.presets.tianditu_mercator)
```

或通过静态方式：

```javascript
CzmImagery.setPreset(imagery, CzmImagery.presets.tianditu_mercator)
```

## 应用后修改属性

预设会覆盖属性值，但应用后仍可自行修改：

```javascript
imagery.setPreset(imagery.presets.tianditu_mercator)
imagery.source = { ...imagery.source, maximumLevel: 14 }
```

## 多个预设叠加

后应用的预设会覆盖同名属性：

```javascript
imagery.setPreset(imagery.presets.offline)        // 先设离线
imagery.setPreset(imagery.presets.arcgis_imagery)  // 再覆盖为ArcGIS
```

## 查看预设详情

```javascript
// 查看预设列表
console.log(Object.keys(CzmImagery.presets))
// 查看每个预设的类型、名称、描述
for (var k in CzmImagery.presets) {
    var p = CzmImagery.presets[k]
    console.log(k, ':', p.type, '-', p.description)
}
// 查看 object 类型预设会设置哪些属性
console.log(CzmImagery.presets.arcgis_imagery.obj)
```

各对象的预设列表详见 `docs/ai/objs/<类名>.md` 的「预设」章节。

## ⚠️ 常见错误

**presets.xxx 是预设对象（PresetType），不是属性值！**

```javascript
// ❌ 错误：把预设对象直接赋给属性
imagery.source = imagery.presets.tianditu_mercator
// ✅ 正确：通过 setPreset 方法应用
imagery.setPreset(imagery.presets.tianditu_mercator)
```

**预设绑定在类上，不能跨类使用：**

```javascript
// ❌ 错误：CzmImagery 的预设不能用于 CzmTerrain
terrain.setPreset(CzmImagery.presets.arcgis_imagery)
```

## 注意事项

- 预设会覆盖对象已有属性值
- 应在对象创建后立即应用预设
- 只能使用内置预设，不能自行创建
