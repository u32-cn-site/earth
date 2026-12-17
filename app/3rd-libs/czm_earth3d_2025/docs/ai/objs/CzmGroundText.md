# CzmGroundText

## 概述
CzmGroundText用于在三维地球表面上创建和显示文本。文本可以精确定位在地球表面的任意位置,并支持自定义样式和方向,支持通过两个点控制文本位置和方向,提供交互式创建文本的功能。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制地面文本的显示状态
- **事件**: showChanged

### text
- **类型**: string
- **默认值**: '请输入文本内容'
- **描述**: 地面文本显示的内容
- **事件**: textChanged

### textStyle
- **类型**: Partial<TextStyle> | null
- **默认值**: null
- **描述**: 地面文本的自定义样式配置
- **事件**: textStyleChanged

### lbhs
- **类型**: vmath.N3[]
- **默认值**: []
- **描述**: 地面文本的位置和方向控制点数组
- **事件**: lbhsChanged

### impl
- **类型**: CzmGroundTextImpl
- **描述**: 地面文本对象的内部实现实例

### multiPointsCreator
- **类型**: MultiPointsCreator
- **描述**: 多点创建器,用于交互式创建地面文本的位置点

### pointsCreator
- **类型**: PointsCreator
- **描述**: 点创建器,提供对底层点创建功能的访问

### creating
- **类型**: boolean
- **描述**: 控制地面文本的创建状态
- **事件**: creatingChanged

## 类型定义

### TextStyle
```javascript
export interface TextStyle {
  fontFamily: string;   // 字体系列
  fontSize: number;     // 字体大小
  fontWeight: string;   // 字体粗细
  fillStyle: string;    // 填充样式
  strokeStyle: string;  // 描边样式
  lineWidth: number;    // 描边线宽
  padding: number;      // 内边距
}
```

## 静态属性

### defaultTextStyle
- **类型**: TextStyle
- **描述**: 地面文本的默认样式配置
- **值**:
  ```javascript
  {
    fontFamily: 'sans-serif',
    fontSize: 64,
    fontWeight: 'normal',
    fillStyle: '#FFF',
    strokeStyle: '#FFF',
    lineWidth: 1,
    padding: 4,
  }
  ```

## 方法

### flyTo(options?)
- **参数**:
  - options.viewDistanceRatio: number (默认: 1.0) - 视图距离比例
  - options.duration: number (默认: 1.0) - 飞行持续时间(秒)
  - options.viewDistance: number (可选) - 固定视图距离
- **返回值**: ReturnType<typeof CzmEarth3DObj.prototype.flyTo>
- **描述**: 飞行到地面文本的最佳视角
- **示例**:
  ```javascript
  await groundText.flyTo({
    duration: 2.0,
    viewDistanceRatio: 1.5
  });
  ```

### create(channel?, parentContext?)
- **参数**:
  - channel: string (可选) - 创建操作的通信渠道
  - parentContext: WorkRunningContext<any> (可选) - 创建操作的父级上下文环境
- **返回值**: Promise<any>
- **描述**: 启动交互式地面文本创建流程,用户点击位置点确定文本位置和方向
- **示例**:
  ```javascript
  const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
  const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);
  try {
    await groundText.create();
    console.log('文本创建成功');
    groundText.text = "重要地点";
  } catch (error) {
    console.log('用户取消了文本创建');
  }
  ```

### constructor(createOptions)
- **参数**:
  - createOptions: CzmEarth3DObj.CreateOptions - 创建对象的配置选项
- **描述**: 创建地面文本对象实例
- **示例**:
  ```javascript
  const groundText = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmGroundText, {
    id: 'text-1',
    name: '地面文本'
  });
  ```

## 特殊功能
- 交互式创建:支持通过点击创建文本位置和方向
- 自定义样式:支持字体、颜色、大小等样式配置
- 方向控制:通过两个点控制文本位置和方向
- 相机飞行:支持飞行到文本位置
- 多点标绘:使用MultiPointsCreator进行交互式标绘

## 使用示例

### 基本用法
```javascript
// 创建地面文本对象
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

// 设置文本内容
groundText.text = "北京天安门";

// 设置文本位置和方向
groundText.lbhs = [
  [116.3912, 39.9075, 0],  // 文本中心位置
  [116.3912, 39.9085, 0]   // 文本向上方向(向北)
];
```

### 自定义文本样式
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

// 设置文本内容
groundText.text = "重要地点 ★★★";

// 自定义样式
groundText.textStyle = {
  fontSize: 48,
  fillStyle: '#FF0000',     // 红色填充
  strokeStyle: '#FFFFFF',   // 白色描边
  fontWeight: 'bold',
  lineWidth: 2,
  padding: 6
};

// 设置位置
groundText.lbhs = [
  [116.3912, 39.9075, 0]
];
```

### 交互式创建文本
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

// 启动交互式创建流程
try {
  await groundText.create();
  // 用户在地图上点击两个点后,文本被创建

  // 设置文本内容和样式
  groundText.text = "业务标注";
  groundText.textStyle = {
    fontSize: 48,
    fillStyle: '#FF0000'
  };
} catch (error) {
  console.log('用户取消了文本创建');
}
```

### 指定channel的用法
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const text1 = g_czmApps[0].createObjFromClass(CzmGroundText);
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const text2 = g_czmApps[0].createObjFromClass(CzmGroundText);

// 使用不同的channel同时启动两个创建流程
text1.create('text_channel_1');
text2.create('text_channel_2');
```

### 监听创建状态
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

// 监听创建状态变化
groundText.creatingChanged.disposableOn((creating) => {
  console.log(`创建状态: ${creating ? '创建中' : '未创建'}`);
});

// 启动创建
groundText.create();
```

### 完整示例
```javascript
// 创建地面文本对象
const groundText = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmGroundText, {
  id: 'label-beijing',
  name: '北京标签'
})!;

// 设置文本内容
groundText.text = "北京天安门广场";

// 设置样式
groundText.textStyle = {
  fontSize: 64,
  fillStyle: '#FFFFFF',     // 白色填充
  strokeStyle: '#FF0000',   // 红色描边
  fontWeight: 'bold',
  lineWidth: 3,
  padding: 8,
  fontFamily: 'Microsoft YaHei'
};

// 设置位置和方向
groundText.lbhs = [
  [116.3912, 39.9075, 0],  // 天安门位置
  [116.3912, 39.9085, 0]   // 向北100米
];

// 控制显示
groundText.show = true;

// 飞行到文本位置
await groundText.flyTo({
  duration: 2.0,
  viewDistanceRatio: 2.0
});
```

### 只设置位置,使用默认方向
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

groundText.text = "默认方向文本";

// 只设置中心位置,使用默认方向
groundText.lbhs = [
  [116.3912, 39.9075, 0]
];
```

### 重置为默认样式
```javascript
const { CzmGroundText } = czm_earth3d_2025.czm_earth3d_core;
const groundText = g_czmApps[0].createObjFromClass(CzmGroundText);

// 重置为默认样式
groundText.textStyle = null;
```
