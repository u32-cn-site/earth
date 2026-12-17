# CzmIFrameOverlay

## 概述

CzmIFrameOverlay 是继承自 CzmEarth3DObj 的 iframe 覆盖层组件，用于在 3D 地球场景中叠加显示 HTML 内容。支持自定义位置、大小、样式，并提供与 iframe 内容的双向通信机制。

## 主要应用场景

- **外部页面嵌入** - 在三维场景中嵌入外部 Web 应用或页面
- **信息弹窗** - 通过 iframe 加载富文本、表格等复杂内容
- **交互式控制面板** - 嵌入独立的交互界面，通过通信机制与父窗口联动
- **数据可视化** - 嵌入图表、报表等第三方 Web 内容

## 核心特性

- ✅ **iframe 嵌入** - 支持加载任意 URL 或本地 HTML 页面
- ✅ **双向通信** - 支持父窗口与 iframe 内容之间的函数调用
- ✅ **动态样式控制** - 支持运行时调整位置、大小和层级
- ✅ **显示控制** - 支持动态显示/隐藏覆盖层
- ✅ **安全通信机制** - iframe 需加载 czmEarth3dCallParentFunc.js 脚本

## 属性

### show
- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 控制 iframe 覆盖层的显示/隐藏状态
- **事件**: `showChanged`
- **示例**:
  ```javascript
  overlay.show = false; // 隐藏覆盖层
  overlay.show = true;  // 显示覆盖层
  ```

### iFrameSrc
- **类型**: `string`
- **默认值**: `'${CzmEarth3DAssets}/misc/example_for_iframe_dlg.html'`
- **描述**: iframe 的源地址 URL，支持相对路径和绝对路径
- **事件**: `iFrameSrcChanged`
- **示例**:
  ```javascript
  overlay.iFrameSrc = 'https://example.com/content.html';
  overlay.iFrameSrc = '${CzmEarth3DAssets}/misc/example_for_iframe_dlg.html';
  ```

### rootDivStyle
- **类型**: `Partial<CSSStyleDeclaration>`
- **默认值**:
  ```javascript
  {
    position: 'absolute',
    top: '200px',
    left: '200px',
    width: '400px',
    height: '300px',
    zIndex: '1000',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  }
  ```
- **描述**: 控制覆盖层容器的位置、大小、层级等 CSS 样式属性
- **事件**: `rootDivStyleChanged`
- **示例**:
  ```javascript
  overlay.rootDivStyle = {
    ...overlay.rootDivStyle,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    border: '1px solid #ccc'
  };
  ```

### impl
- **类型**: `CzmIFrameOverlayImpl`
- **描述**: iframe 覆盖层的实现对象实例，包含底层实现逻辑
- **访问**: `@internal` - 内部使用

## 方法

### setSize(width, height)
- **参数**:
  - `width: number` - 覆盖层宽度（像素）
  - `height: number` - 覆盖层高度（像素）
- **返回值**: `void`
- **描述**: 更新覆盖层的宽度和高度，保持其他样式属性不变
- **示例**:
  ```javascript
  overlay.setSize(600, 400);
  overlay.setSize(window.innerWidth, window.innerHeight);
  ```

### setPosition(position)
- **参数**:
  - `position: Object` - 位置配置对象
    - `left?: number` - 左边距（像素）
    - `top?: number` - 上边距（像素）
    - `right?: number` - 右边距（像素）
    - `bottom?: number` - 下边距（像素）
- **返回值**: `void`
- **描述**: 设置覆盖层在页面中的位置，可以使用 left/top 或 right/bottom 定位
- **示例**:
  ```javascript
  overlay.setPosition({ left: 100, top: 50 });
  overlay.setPosition({ right: 20, bottom: 20 });
  ```

### setZIndex(zIndex)
- **参数**:
  - `zIndex: number` - CSS z-index 值
- **返回值**: `void`
- **描述**: 控制覆盖层在页面中的层级顺序，数值越大显示越靠前
- **示例**:
  ```javascript
  overlay.setZIndex(9999);
  ```

### registerFunc(funcStr, func)
- **参数**:
  - `funcStr: string` - 函数名称标识符
  - `func: Function` - 要注册的函数，可以是同步或异步函数
- **返回值**: `void`
- **描述**: 将函数注册到 iframe 的通信系统中，使得 iframe 内容可以通过 czmEarth3dCallParentFunc 调用这些函数
- **示例**:
  ```javascript
  overlay.registerFunc('getUserInfo', async () => {
    const response = await fetch('/api/user/info');
    return await response.json();
  });

  // iframe 中调用
  // const userInfo = await czmEarth3dCallParentFunc('getUserInfo');
  ```

### unregisterFunc(funcStr)
- **参数**:
  - `funcStr: string` - 要注销的函数名称标识符
- **返回值**: `void`
- **描述**: 从 iframe 的调用列表中移除指定的函数，防止内存泄漏
- **示例**:
  ```javascript
  overlay.unregisterFunc('getUserInfo');
  ```

### getRegisteredFunc(funcStr)
- **参数**:
  - `funcStr: string` - 函数名称标识符
- **返回值**: `Function | undefined`
- **描述**: 检查指定名称的函数是否已注册并返回该函数
- **示例**:
  ```javascript
  const func = overlay.getRegisteredFunc('myFunc');
  if (func) {
    console.log('函数已注册');
  }
  ```

### printAllRegisteredFuncs()
- **参数**: 无
- **返回值**: `void`
- **描述**: 输出当前所有已注册函数的名称到控制台，用于调试和状态检查
- **示例**:
  ```javascript
  overlay.printAllRegisteredFuncs();
  ```

### callChildFunc(funcStr, ...args)
- **参数**:
  - `funcStr: string | Function` - 函数参数，支持三种形式：
    1. 已注册函数名字符串
    2. 函数代码字符串
    3. 函数对象
  - `...args: any[]` - 传递给函数的参数列表
- **返回值**: `Promise<any>`
- **描述**: 允许父窗口直接调用 iframe 中定义的函数，实现双向通信
- **示例**:
  ```javascript
  // 形式1：调用已注册函数
  const result = await overlay.callChildFunc('calculateDistance', lat1, lng1, lat2, lng2);

  // 形式2：使用函数代码字符串
  await overlay.callChildFunc(`
    function(width, height) {
      const container = document.getElementById('container');
      if (container) {
        container.style.width = width + 'px';
        container.style.height = height + 'px';
      }
    }
  `, 800, 600);

  // 形式3：直接传递函数对象
  const sum = await overlay.callChildFunc((a, b) => a + b, 10, 20);
  ```

## 使用示例

### 示例1：基本使用

```javascript
// 创建 iframe 覆盖层
const overlay = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmIFrameOverlay);

// 设置 iframe 源地址
overlay.iFrameSrc = '${CzmEarth3DAssets}/misc/example_for_iframe_dlg.html';

// 设置位置和大小
overlay.setSize(600, 400);
overlay.setPosition({ left: 100, top: 100 });
```
**说明**：展示最基本的创建方式，设置 iframe 地址和布局

### 示例2：通信机制使用

```javascript
const overlay = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmIFrameOverlay);

// 父窗口注册服务函数
overlay.registerFunc('getUserInfo', async () => {
  const response = await fetch('/api/user/info');
  const userData = await response.json();
  return {
    name: userData.name,
    role: userData.role,
  };
});

overlay.registerFunc('hideOverlay', () => {
  overlay.show = false;
  return { success: true, message: '覆盖层已隐藏' };
});

overlay.registerFunc('saveData', async (data) => {
  const response = await fetch('/api/data/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await response.json();
});
```
**说明**：展示如何通过 registerFunc 注册供 iframe 调用的服务函数，iframe 中通过 `czmEarth3dCallParentFunc('getUserInfo')` 调用

### 示例3：样式定制

```javascript
const overlay = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmIFrameOverlay);

// 设置透明背景和圆角
overlay.rootDivStyle = {
  ...overlay.rootDivStyle,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  border: '1px solid #ccc',
  borderRadius: '8px',
  boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
};

// 动态调整大小
overlay.setSize(window.innerWidth * 0.8, window.innerHeight * 0.6);

// 居中显示
overlay.setPosition({
  left: (window.innerWidth - 800) / 2,
  top: (window.innerHeight - 600) / 2
});
```
**说明**：展示如何自定义覆盖层的样式、大小和位置

### 示例4：调用 iframe 函数

```javascript
const overlay = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmIFrameOverlay);

// 调用 iframe 页面中的函数，获取页面信息
const pageInfo = await overlay.callChildFunc(`
  function() {
    return {
      title: document.title,
      url: window.location.href,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };
  }
`);

console.log('页面信息:', pageInfo);
```
**说明**：展示如何通过 callChildFunc 从父窗口调用 iframe 中的函数，实现双向通信

## 最佳实践

1. **资源清理**：不再需要的函数应及时通过 unregisterFunc 注销，防止内存泄漏
2. **调试**：使用 printAllRegisteredFuncs 检查当前注册的函数列表
3. **层级管理**：为不同覆盖层设置合理的 zIndex 值，避免遮挡冲突
4. **通信安全**：iframe 页面必须加载 `${CzmEarth3DAssets}/misc/czmEarth3dCallParentFunc.js` 才能使用双向通信
5. **错误处理**：callChildFunc 返回 Promise，建议使用 try/catch 处理调用失败的情况

## 相关类

- `CzmIFrameOverlayImpl` - iframe 覆盖层实现类
- `CzmEarth3DObj` - 基类，所有图元对象的父类
- `CzmCustomOverlay` - 另一种自定义覆盖层实现，支持任意 HTML 内容

---

本文档最后更新于 2026-04-14
