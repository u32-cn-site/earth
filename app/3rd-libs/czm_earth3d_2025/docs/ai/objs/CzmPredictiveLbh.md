# CzmPredictiveLbh

## 概述

CzmPredictiveLbh 是位置预测对象，继承自 CzmEarth3DObj。用于在3D地球场景中进行位置预测，根据历史位置数据来预测当前时间或未来时间的位置。

**继承关系**：`CzmPredictiveLbh extends CzmEarth3DObj`

**对象类型注册**：
- displayName: `'预测位置'`
- description: `'位置预测对象。根据当前位置和速度向量预测未来位置，用于轨迹预测和提前量计算。输出预测位置数组，可配置预测步数和时间间隔。'`
- tags: `['advanced', 'prediction', 'utility']`

## 属性

### 基础属性

### currentTime
- **类型**: number
- **默认值**: Date.now()
- **描述**: 当前时间（毫秒），用于触发预测计算
- **事件**: currentTimeChanged

### autoCurrentTime
- **类型**: boolean
- **默认值**: true
- **描述**: 是否自动更新当前时间。设置为 true 时，会自动使用 requestAnimationFrame 更新 currentTime 为当前时间；设置为 false 时，需要手动设置 currentTime
- **事件**: autoCurrentTimeChanged

### maxLostTime
- **类型**: number
- **默认值**: 600
- **描述**: 最大丢失时间（毫秒）。控制从当前预测位置到平滑过渡位置的过渡时间。当预测位置更新时，会使用线性插值在 maxLostTime 时间内平滑过渡到新位置。设置为 0 时，预测位置会立即更新，不进行平滑过渡
- **事件**: maxLostTimeChanged

### maxHistoryTimeLbhsLength
- **类型**: number
- **默认值**: 100
- **描述**: 最大历史记录长度，当历史记录超过此长度时，自动移除最早的记录
- **事件**: maxHistoryTimeLbhsLengthChanged

### samplingInterval
- **类型**: number
- **默认值**: 600
- **描述**: 采样间隔（毫秒）。控制历史记录的采样频率。当添加新记录时，如果新记录与倒数第二条记录的时间间隔小于此值，则替换最后一条记录；否则新增一条记录。设置为 0 表示不启用采样间隔控制，总是新增记录
- **事件**: samplingIntervalChanged

### predictMode
- **类型**: 'linear' | 'quadratic'
- **默认值**: 'linear'
- **描述**: 预测模式。'linear' 表示线性预测，使用最近2个历史点；'quadratic' 表示二次预测，使用最近3个历史点
- **事件**: predictModeChanged

### isFinished
- **类型**: boolean
- **默认值**: false
- **描述**: 是否已完成。标记轨迹是否已完成。完成后，预测超过最后一条记录时间的位置时，将返回最后一条记录的位置
- **事件**: isFinishedChanged

### showHelper
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示轨迹。控制历史轨迹的可视化。设置为 true 时，会在场景中绘制历史轨迹折线和点
- **事件**: showHelperChanged

## 计算属性

### currentPredictedLbh
- **类型**: [number, number, number] | null
- **描述**: 当前预测位置。基于 currentTime 和历史数据计算的预测位置。当 currentTime 变化时，会自动更新此属性
- **事件**: 无（通过 impl.currentPredictedLbhChanged 访问）

### currentLbh
- **类型**: [number, number, number] | null
- **描述**: 平滑过渡位置。从当前预测位置平滑过渡到的目标位置。当 currentPredictedLbh 变化时，会在 maxLostTime 时间内从当前位置平滑过渡到预测位置。如果 maxLostTime 为 0，则此属性与 currentPredictedLbh 相同
- **事件**: 无（通过 impl.currentLbhChanged 访问）

### historyCount
- **类型**: number
- **描述**: 获取历史记录数量

## 事件

### currentTimeChanged
- **触发时机**: currentTime 属性值变化时
- **回调参数**: (value: number, oldValue: number)
- **描述**: 监听当前时间变化，可用于触发预测计算

### autoCurrentTimeChanged
- **触发时机**: autoCurrentTime 属性值变化时
- **回调参数**: (value: boolean, oldValue: boolean)
- **描述**: 监听自动更新时间开关状态变化

### maxLostTimeChanged
- **触发时机**: maxLostTime 属性值变化时
- **回调参数**: (value: number, oldValue: number)
- **描述**: 监听平滑过渡时间配置变化

### maxHistoryTimeLbhsLengthChanged
- **触发时机**: maxHistoryTimeLbhsLength 属性值变化时
- **回调参数**: (value: number, oldValue: number)
- **描述**: 监听最大历史记录长度配置变化

### samplingIntervalChanged
- **触发时机**: samplingInterval 属性值变化时
- **回调参数**: (value: number, oldValue: number)
- **描述**: 监听采样间隔配置变化

### predictModeChanged
- **触发时机**: predictMode 属性值变化时
- **回调参数**: (value: 'linear' | 'quadratic', oldValue: 'linear' | 'quadratic')
- **描述**: 监听预测模式变化

### isFinishedChanged
- **触发时机**: isFinished 属性值变化时
- **回调参数**: (value: boolean, oldValue: boolean)
- **描述**: 监听轨迹完成状态变化

### showHelperChanged
- **触发时机**: showHelper 属性值变化时
- **回调参数**: (value: boolean, oldValue: boolean)
- **描述**: 监听轨迹可视化开关状态变化

### currentPredictedLbhChanged
- **触发时机**: 当前预测位置变化时
- **回调参数**: (value: [number, number, number] | null, oldValue: [number, number, number] | null)
- **描述**: 监听预测位置变化，通过 `impl.currentPredictedLbhChanged` 访问

### currentLbhChanged
- **触发时机**: 平滑过渡位置变化时
- **回调参数**: (value: [number, number, number] | null, oldValue: [number, number, number] | null)
- **描述**: 监听平滑过渡位置变化，通过 `impl.currentLbhChanged` 访问

## 方法

### pushHistoryTimeLbh(time, lbh)
- **参数**:
  - time: number - 时间戳（毫秒）
  - lbh: [number, number, number] - 位置 [经度, 纬度, 高度]，单位为度
- **返回值**: void
- **描述**: 添加历史时间位置记录。此方法会自动计算经纬度对应的笛卡尔坐标，并将其与时间戳和经纬度一起存储。添加后会自动更新 currentTime 属性，触发自动预测
- **示例**:
  ```javascript
  // 设置采样间隔为500ms
  predictor.samplingInterval = 500;
  
  // 添加历史记录
  predictor.pushHistoryTimeLbh(1000, [116.39, 39.9, 100]);
  predictor.pushHistoryTimeLbh(1200, [116.395, 39.905, 105]); // 替换上一条（间隔200ms < 500ms）
  predictor.pushHistoryTimeLbh(2000, [116.40, 39.91, 110]);  // 新增（间隔800ms > 500ms）
  ```

### predictLbh(time)
- **参数**:
  - time: number - 要预测的时间戳（毫秒）
- **返回值**: [number, number, number] | null
- **描述**: 预测指定时间的位置。根据 predictMode 选择预测算法（线性或二次），使用笛卡尔坐标进行计算，最后返回经纬度格式的预测结果。预测结果会同时更新到 currentPredictedLbh 属性中。如果无法预测返回 null
- **示例**:
  ```javascript
  // 预测未来某个时刻的位置
  const predictedLbh = predictor.predictLbh(4000);
  if (predictedLbh) {
      console.log('预测位置:', predictedLbh);
  }
  ```

### clearHistory()
- **参数**: 无
- **返回值**: void
- **描述**: 清空历史记录。清空所有历史时间位置记录，并将 currentTime 和 currentPredictedLbh 重置
- **示例**:
  ```javascript
  predictor.clearHistory();
  ```

### finish()
- **参数**: 无
- **返回值**: void
- **描述**: 完成轨迹。标记轨迹已完成。完成后，预测超过最后一条记录时间的位置时，将返回最后一条记录的位置，而不是继续外推预测
- **示例**:
  ```javascript
  // 添加历史数据
  predictor.pushHistoryTimeLbh(1000, [116.39, 39.9, 100]);
  predictor.pushHistoryTimeLbh(2000, [116.40, 39.91, 110]);
  predictor.pushHistoryTimeLbh(3000, [116.41, 39.92, 120]);
  
  // 完成轨迹
  predictor.finish();
  
  // 此时预测未来位置，将返回最后一条记录
  predictor.predictLbh(10000); // 返回 [116.41, 39.92, 120]
  ```

### reset()
- **参数**: 无
- **返回值**: void
- **描述**: 重置状态。重置完成状态，清空历史记录，并重置 currentTime 和 currentPredictedLbh
- **示例**:
  ```javascript
  predictor.finish();
  // ... 一些操作
  predictor.reset(); // 重置所有状态
  ```

## 内部组件

### impl
- **类型**: CzmPredictiveLbhImpl
- **描述**: 实现类实例，包含位置预测的核心算法和可视化组件

## 类型定义

```javascript
/**
 * 预测模式类型
 */
type PredictMode = 'linear' | 'quadratic'

/**
 * 历史记录类型
 *
 * 三元组：[时间戳, 经纬度, 笛卡尔坐标]
 * - 时间戳：毫秒
 * - 经纬度：[经度, 纬度, 高度]
 * - 笛卡尔坐标：[x, y, z]（ECEF坐标系）
 */
type HistoryRecord = [
    number,                      // 时间戳（毫秒）
    [number, number, number],    // 经纬度 [经度, 纬度, 高度]
    [number, number, number]     // 笛卡尔坐标 [x, y, z]
]
```

## 使用示例

### 基本使用

```javascript
// 创建预测对象
const { CzmPredictiveLbh } = czm_earth3d_2025.czm_earth3d_core;
const predictor = g_czmApps[0].createObjFromClass(CzmPredictiveLbh);

// 配置预测模式
predictor.predictMode = 'quadratic';
predictor.maxHistoryTimeLbhsLength = 100;

// 添加历史数据（服务器推送的位置，有时间延迟）
predictor.pushHistoryTimeLbh(1000, [116.39, 39.9, 100]);
predictor.pushHistoryTimeLbh(2000, [116.40, 39.91, 110]);
predictor.pushHistoryTimeLbh(3000, [116.41, 39.92, 120]);

// 方式1：设置currentTime自动触发预测
predictor.currentTime = 3500;
console.log('当前预测位置:', predictor.currentPredictedLbh);

// 方式2：手动调用predictLbh预测任意时间点
const futureLbh = predictor.predictLbh(4000);
console.log('未来预测位置:', futureLbh);
```

### 实时位置仿真

```javascript
// 创建预测对象并显示辅助线
const { CzmPredictiveLbh } = czm_earth3d_2025.czm_earth3d_core;
const predictor = g_czmApps[0].createObjFromClass(CzmPredictiveLbh);

predictor.showHelper = true;
predictor.reset();

// 历史轨迹数据（包含时间戳和位置信息）
const d = [
    [120000, [120.8622709816443, 22.172249954297428, 0]],
    [156000, [120.84646454350815, 22.152538388294047, 3738.374291115312]],
    [192000, [120.83066253276203, 22.132825299827104, 6605.671077504726]],
    [228000, [120.81486494414783, 22.113110690822108, 8601.890359168243]],
    [264000, [120.79907177241087, 22.0933945632029, 9727.03213610586]],
    [300000, [120.78328301230007, 22.073676918891675, 9981.09640831758]],
    [336000, [120.76749865856773, 22.053957759809, 9364.083175803402]],
    [372000, [120.75171870596978, 22.034237087873784, 7875.992438563328]],
    [408000, [120.73594314926548, 22.014514905003303, 5516.824196597354]],
    [444000, [120.72017198321768, 21.994791213113203, 2286.578449905479]]
];

g_czmApps[0].camera.flyTo({ lbh: [120.79184667739516, 22.058482942174425, 0], viewDistance: 100000, hpr: [340.4186735406875, -33.79326487364882, 0.0038101473289940454] })

// 模拟实时推送位置数据，每秒推送一次
const l = d.length;
for (let i = 0; i < l; i++) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    // 推送历史位置数据（带有时间延迟）
    pl.pushHistoryTimeLbh(Date.now() - 300, d[i][1]);
    // 预测当前位置
    const predictedLbh = pl.predictLbh(Date.now());
    if (!predictedLbh) continue;
    // 在这里可以使用预测位置更新对象位置
}

// 完成轨迹
pl.finish();
```

### 采样间隔控制

```javascript
const { CzmPredictiveLbh } = czm_earth3d_2025.czm_earth3d_core;
const predictor = g_czmApps[0].createObjFromClass(CzmPredictiveLbh);

// 设置采样间隔为500ms
predictor.samplingInterval = 500;

// 添加历史记录
predictor.pushHistoryTimeLbh(1000, [116.39, 39.9, 100]);
predictor.pushHistoryTimeLbh(1200, [116.395, 39.905, 105]); // 替换上一条（间隔200ms < 500ms）
predictor.pushHistoryTimeLbh(2000, [116.40, 39.91, 110]);  // 新增（间隔800ms > 500ms）

console.log(predictor.historyCount); // 输出: 2
```

### 轨迹完成和重置

```javascript
const { CzmPredictiveLbh } = czm_earth3d_2025.czm_earth3d_core;
const predictor = g_czmApps[0].createObjFromClass(CzmPredictiveLbh);

// 添加历史数据
predictor.pushHistoryTimeLbh(1000, [116.39, 39.9, 100]);
predictor.pushHistoryTimeLbh(2000, [116.40, 39.91, 110]);
predictor.pushHistoryTimeLbh(3000, [116.41, 39.92, 120]);

// 完成轨迹
predictor.finish();

// 预测未来位置，将返回最后一条记录
const result1 = predictor.predictLbh(10000);
console.log(result1); // 输出: [116.41, 39.92, 120]

// 重置状态
predictor.reset();
const result2 = predictor.predictLbh(10000);
console.log(result2); // 输出: null (因为历史记录已清空)
```

### 自动预测模式

```javascript
const { CzmPredictiveLbh } = czm_earth3d_2025.czm_earth3d_core;
const predictor = g_czmApps[0].createObjFromClass(CzmPredictiveLbh);

// 启用自动更新当前时间（默认已启用）
predictor.autoCurrentTime = true;

// 添加历史数据
predictor.pushHistoryTimeLbh(Date.now() - 2000, [116.39, 39.9, 100]);
predictor.pushHistoryTimeLbh(Date.now() - 1000, [116.40, 39.91, 110]);
predictor.pushHistoryTimeLbh(Date.now() - 500, [116.41, 39.92, 120]);

// 等待一段时间后，会自动触发预测
setTimeout(() => {
    console.log('当前预测位置:', predictor.currentPredictedLbh);
}, 1000);
```
