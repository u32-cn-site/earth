# CzmPlayer

## 概述
CzmPlayer 是3D地球场景中的交互式媒体播放器，继承自 CzmEarth3DObj。用于在三维场景中播放媒体内容，支持视频/音频播放，提供播放控制接口（播放/暂停/进度控制等）。

## 属性

### show
- **类型**: boolean
- **默认值**: false
- **描述**: 控制播放器是否可见
- **事件**: showChanged

### playing
- **类型**: boolean
- **默认值**: false
- **描述**: 控制媒体播放状态，true表示正在播放，false表示暂停或停止
- **事件**: playingChanged

### currentTime
- **类型**: number
- **默认值**: 0
- **描述**: 当前播放时间（秒）
- **事件**: currentTimeChanged

### duration
- **类型**: number
- **默认值**: 0
- **描述**: 媒体总时长（秒）
- **事件**: durationChanged

### loop
- **类型**: boolean
- **默认值**: false
- **描述**: 是否循环播放
- **事件**: loopChanged

### speed
- **类型**: number
- **默认值**: 1
- **描述**: 播放速度，1为正常速度，大于1为快放，小于1为慢放
- **事件**: speedChanged

### progress
- **类型**: number
- **默认值**: 0
- **描述**: 播放进度（0-1）
- **事件**: progressChanged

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
  player.flyTo();
  ```

## 特殊功能
- 媒体播放控制：支持播放、暂停、进度控制
- 播放速度调节：支持快放和慢放
- 循环播放：支持循环播放功能

## 使用示例

### 基本使用
```javascript
// 创建播放器对象
const { CzmPlayer } = czm_earth3d_2025.czm_earth3d_core;
const player = g_czmApps[0].createObjFromClass(CzmPlayer);

// 显示播放器
player.show = true;

// 设置媒体时长
player.duration = 120; // 120秒
```

### 播放控制
```javascript
// 开始播放
player.playing = true;

// 暂停播放
player.playing = false;

// 设置播放进度
player.currentTime = 60; // 跳转到60秒位置

// 设置播放速度
player.speed = 2; // 2倍速播放

// 设置循环播放
player.loop = true;
```

### 监听播放事件
```javascript
// 监听播放状态变化
player.playingChanged.disposableOn((playing) => {
    console.log('播放状态:', playing ? '播放中' : '已暂停');
});

// 监听播放进度变化
player.currentTimeChanged.disposableOn((currentTime) => {
    console.log('当前播放时间:', currentTime);
    const progress = (currentTime / player.duration) * 100;
    console.log('播放进度:', progress.toFixed(2) + '%');
});

// 监听播放完成
player.progressChanged.disposableOn((progress) => {
    if (progress >= 1 && !player.loop) {
        console.log('播放完成');
    }
});
```

### 进度条控制
```javascript
// 获取当前播放进度
const currentProgress = player.progress;
console.log('当前进度:', (currentProgress * 100).toFixed(2) + '%');

// 通过进度值设置播放进度
player.unboundedProgress = 0.5; // 跳转到50%位置（progress取值范围0-1）
```
