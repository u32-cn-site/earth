# CzmWatcher

## 概述
CzmWatcher 是3D地球场景中的监视器对象，继承自 CzmEarth3DObj。用于监听多个对象属性的变化，并在变化时执行相应操作。支持两种监听模式：事件监听模式和属性监听模式，可实现对象属性自动同步或自定义回调执行。

## 属性

### enabled
- **类型**: boolean
- **默认值**: false
- **描述**: 控制监视器是否启用，true时监听生效，false时监听暂停
- **事件**: enabledChanged

### watchPairs
- **类型**: WatchPair[]
- **默认值**: []
- **描述**: 监听对数组，定义要监听的事件或属性，支持动态添加、删除监听
- **事件**: watchPairsChanged

## 方法

### flyTo(options?)
- **参数**:
  - options: FlyToOptionsType (可选)
    - viewDistanceRatio: number (默认: 1) - 视距比例
    - duration: number (默认: 500) - 飞行时长(毫秒)
    - viewDistance: number (可选) - 固定视距
- **返回值**: Promise<void> | null
- **描述**: 飞行到对象的最佳观察位置（当前未实现）
- **示例**:
  ```javascript
  // 当前未实现，调用会输出错误信息
  watcher.flyTo();
  ```

## 特殊功能
- 事件监听：支持监听任意事件并执行回调函数
- 属性同步：支持监听对象属性并自动同步到目标对象属性
- 动态管理：支持动态添加、删除监听对
- 自动清理：使用ObjResettingWithEvent实现自动生命周期管理

## 类型定义

```javascript
/**
 * 监听对类型
 * 
 * 定义了两种监听模式：
 * 1. 事件监听模式：`[event, callback]` - 监听一个事件，触发时执行回调函数
 *    - watched参数：Event类型的事件对象
 *    - targetParams参数：必须是回调函数
 * 
 * 2. 属性监听模式：`[[watchedObj, watchedProp], targetParams]` - 监听一个对象属性，触发时更新目标对象属性或执行回调
 *    - watched参数：数组形式 [对象, 属性名]
 *    - targetParams参数：可以是回调函数，或 [目标对象, 目标属性名] 数组
 */
export type WatchPair = [event: Event<any[]>, callback: () => void] | 
    [watched: Event<any[]> | [obj: CzmEarth3DObj, propName: string], targetParams: (() => void) | [obj: CzmEarth3DObj, propName: string]];
```

## 使用示例

### 基本使用 - 属性同步
```javascript
// 创建两个对象
const { CzmPolylinePath } = czm_earth3d_2025.czm_earth3d_core;
const path = g_czmApps[0].createObjFromClass(CzmPolylinePath);
const lbs = [ [ 118.2383218, 24.7422841 ], [ 118.2382863, 24.7419068 ], [ 118.2383574, 24.7411573 ], [ 118.2387223, 24.7398692 ], [ 118.2389059, 24.7391836 ], [ 118.2390207, 24.7389553 ], [ 118.239119, 24.738603 ], [ 118.239234, 24.7380273 ], [ 118.2392716, 24.7378771 ], [ 118.2393216, 24.7375756 ], [ 118.2393428, 24.7372313 ], [ 118.2393459, 24.7366309 ], [ 118.2392513, 24.7360731 ], [ 118.2391799, 24.7356701 ], [ 118.2388583, 24.7340675 ], [ 118.238605, 24.7327208 ], [ 118.238528, 24.7324097 ], [ 118.238482, 24.7322675 ], [ 118.2380123, 24.731255 ], [ 118.2378396, 24.7308635 ], [ 118.2376945, 24.7306195 ], [ 118.2375261, 24.7303711 ], [ 118.2372891, 24.7300786 ], [ 118.2371925, 24.7299595 ], [ 118.2368481, 24.729618 ], [ 118.2366186, 24.7293657 ], [ 118.2360637, 24.7289392 ], [ 118.2350705, 24.728368 ], [ 118.2339777, 24.7278536 ], [ 118.2331865, 24.7274012 ], [ 118.2326288, 24.7269773 ], [ 118.231886, 24.7261837 ], [ 118.2316932, 24.7258886 ], [ 118.2316156, 24.7257698 ], [ 118.231055, 24.724912 ], [ 118.2296776, 24.7229138 ], [ 118.2287205, 24.7218547 ], [ 118.2280418, 24.7212028 ], [ 118.2276259, 24.7208034 ], [ 118.2264062, 24.7196923 ], [ 118.2252967, 24.7184999 ], [ 118.2247006, 24.71778 ], [ 118.2240184, 24.7168191 ], [ 118.2234258, 24.7157174 ], [ 118.2227745, 24.7142932 ], [ 118.2220613, 24.7130444 ], [ 118.2213067, 24.7116922 ], [ 118.2209403, 24.7110511 ], [ 118.2203282, 24.70998 ], [ 118.2202257, 24.7098114 ] ]
path.lbhs = lbs.map(e => [e[0], e[1], 0])
path.player.show = true
path.player.playing = true
path.flyTo()
// 可以设置折线的颜色
path.polyline.color = [1, 0, 0, 0.5]
// 如果有地形的话，可能需要设置贴地
// path.polyline.ground = true
// 海拔清空
// path.czmPath.timePosRots = path.czmPath.timePosRots.map(e => [e[0], [e[1][0], e[1][1], 0], e[2]])
// 路径关键点贴地(同步的，可能会卡顿)
// path.czmPath.clampToHeight()
// 路径关键点贴地(异步的)
// await path.czmPath.clampToHeightMostDetailed
// 重新计算方向
// path.czmPath.computeRotIfUndefinedUsingLerp(true)

const { CzmModelPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const model = g_czmApps[0].createObjFromClass(CzmModelPrimitive);
model.setPreset(model.presets.czm_sampledata_models_groundvehicle_groundvehicle)
model.fromGltfAsyncOptions = { minimumPixelSize: 100, maximumScale: 200 }
// 如果有地形的话，可能需要设置贴地形式
//model.heightReference = Cesium.HeightReference.CLAMP_TO_TERRAIN

// 创建监视器
const { CzmWatcher } = czm_earth3d_2025.czm_earth3d_core;
const watcher = g_czmApps[0].createObjFromClass(CzmWatcher);

// 设置监听方式有两个
// 方式1：回调模式
// watcher.watchPairs = [
//     [path.currentPositionChanged, () => {
//         model.lbh = path.currentPosition
//     }],
//     [path.currentRotationChanged, () => {
//         model.hpr = path.currentRotation ?? [0, 0, 0]
//     }],
// ];
// 方式2：属性监听模式
watcher.watchPairs = [
    [[path, 'currentPosition'], [model, 'lbh']],
    [[path, 'currentRotation'], [model, 'hpr']]
];

// 启用监视器
watcher.enabled = true;

```

## 注意事项

### 属性同步机制
- 属性同步使用不可变更新方式：数组会创建新数组，对象会创建新对象
- 这确保了响应式系统能正确检测到变化
- 示例：
  ```javascript
  // 原始值是数组
  obj1.positions = [1, 2, 3];
  // 同步时会创建新数组
  obj2.positions = [...obj1.positions]; // [1, 2, 3]
  
  // 原始值是对象
  obj1.style = { color: 'red' };
  // 同步时会创建新对象
  obj2.style = { ...obj1.style }; // { color: 'red' }
  ```

### 事件和属性验证
- 属性监听模式会自动检查 `对象名 + Changed` 事件是否存在
- 如果事件不存在，会在控制台输出警告并跳过该监听
- 属性同步模式会检查目标属性是否存在
- 如果目标属性不存在，会在控制台输出警告并跳过该监听

### enabled属性
- 当前版本中 `enabled` 属性已定义但未实现功能
- 监听器一旦创建即处于启用状态
- 设置 `enabled` 不会影响监听行为（未来版本可能实现）

### 生命周期管理
- 使用 `ObjResettingWithEvent` 实现自动生命周期管理
- 当 `watchPairs` 变化时，旧的监听会自动清理
- 当监视器对象销毁时，所有监听会自动清理

### 性能考虑
- 每次修改 `watchPairs` 都会重建所有监听
- 建议一次性设置所有监听对，避免频繁修改
- 大量监听对可能影响性能，请合理使用
