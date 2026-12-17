# CzmCustomOverlay

## 概述

CzmCustomOverlay是用于在三维地球场景中创建和显示自定义HTML覆盖层的图元对象。它支持任意HTML内容，是一个通用的覆盖层解决方案。

## 主要应用场景

- **信息弹出框**（Popup/InfoWindow）- 显示位置、对象等详细信息
- **图表容器**（ECharts、D3等）- 在三维场景中嵌入数据可视化图表
- **自定义UI控件** - 按钮、工具栏、控制面板等
- **标注和标签** - 自定义样式的文本标注
- **视频播放器** - 在三维场景中播放视频
- **表单和对话框** - 用户交互界面

## 核心特性

- ✅ **完全自定义** - 支持任意HTML内容和CSS样式
- ✅ **双向事件通信** - 支持从覆盖层接收事件和向覆盖层发送事件
- ✅ **生命周期管理** - 自动管理覆盖层的创建、更新和销毁
- ✅ **层级控制** - 通过zIndex控制覆盖层的显示顺序
- ✅ **显示控制** - 支持动态显示/隐藏覆盖层
- ✅ **可销毁类支持** - 支持通过可销毁类管理复杂覆盖层（如ECharts图表）

## 属性

### show
- **类型**: `boolean`
- **默认值**: `true`
- **描述**: 控制覆盖层是否可见
- **事件**: `showChanged`
- **示例**:
  ```javascript
  overlay.show = false; // 隐藏覆盖层
  overlay.show = true;  // 显示覆盖层
  ```

### zIndex
- **类型**: `number`
- **默认值**: `0`
- **描述**: 覆盖层层级，值越大显示越靠前
- **事件**: `zIndexChanged`
- **示例**:
  ```javascript
  overlay.zIndex = 100; // 设置较高层级，使其显示在其他覆盖层之上
  ```

### style
- **类型**: `StyleType | null`
- **默认值**: `null`
- **描述**: 自定义样式配置，类型为任意对象，可以在contentDivConfig的update回调中使用
- **事件**: `styleChanged`
- **示例**:
  ```javascript
  overlay.style = {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    color: 'white',
    padding: '10px',
    borderRadius: '4px'
  };
  ```

### contentDivConfig
- **类型**: `ContentDivConfigType | null`
- **默认值**: `null`（使用默认样式）
- **描述**: 内容Div配置，包含create、update、destroy三个回调函数，用于完全自定义覆盖层内容
- **事件**: `contentDivConfigChanged`
- **详细说明**:
  - `create(overlay): HTMLDivElement | null` - 创建内容Div元素
  - `update(overlay, contentDiv): void` - 更新内容Div元素
  - `destroy(overlay, contentDiv): void` - 销毁内容Div元素

### eventFromInner
- **类型**: `Event<any[]>`
- **描述**: 来自覆盖层的事件，接收覆盖层触发的事件，外部只能监听
- **示例**:
  ```javascript
  overlay.eventFromInner.on((args) => {
    console.log('覆盖层点击事件', args);
  });
  ```

### eventToInner
- **类型**: `Event<any[]>`
- **描述**: 发送事件给覆盖层，外部通过emit发送消息
- **方法**: `emitEventToInner(...args: any[]): void`
- **示例**:
  ```javascript
  overlay.emitEventToInner('updateData', { text: '新内容' });
  ```

### impl
- **类型**: `CzmCustomOverlayImpl`
- **描述**: 覆盖层实现对象，包含覆盖层的渲染和交互逻辑
- **访问**: `@internal` - 内部使用

### manager
- **类型**: `CzmCustomOverlaysManager`
- **描述**: 覆盖层管理器实例，管理应用中的所有自定义覆盖层

## 方法

### emitEventToInner(...args)
- **参数**:
  - `args: any[]` - 事件参数，完全由用户自定义
- **返回值**: `void`
- **描述**: 发送事件给覆盖层
- **示例**:
  ```javascript
  overlay.emitEventToInner('hideDescription');
  overlay.emitEventToInner('updateData', { key: 'value' });
  ```

### setContentDivConfigByDisposableClass(createDisposableClass)
- **参数**:
  - `createDisposableClass: (owner: CzmCustomOverlay) => ContentDivConfigClass` - 创建可销毁类的工厂函数
- **返回值**: `void`
- **描述**: 通过可销毁类设置内容Div配置，适用于复杂的覆盖层场景（如ECharts图表）
- **示例**:
  ```javascript
  overlay.setContentDivConfigByDisposableClass(() => {
    return new EChartsDiv(overlay);
  });
  ```

### constructor(createOptions)
- **参数**:
  - `createOptions: CzmEarth3DObj.CreateOptions` - 创建选项
- **描述**: 创建CzmCustomOverlay实例，并自动将其添加到覆盖层管理器中
- **示例**:
  ```javascript
  const overlay = g_czmApps[0].createObjFromClass(
    czm_earth3d_2025.czm_earth3d_core.CzmCustomOverlay, {
      id: 'overlay-1',
      name: '示例覆盖层'
    }
  );
  ```

### static getManager(app)
- **参数**:
  - `app: CzmEarth3DApp` - Cesium地球应用实例
- **返回值**: `CzmCustomOverlaysManager`
- **描述**: 获取指定应用的覆盖层管理器
- **访问**: `@internal` - 内部使用

## 类型定义

### StyleType
```javascript
export type StyleType = {
  [k: string]: any
}
```
自定义样式类型，用于设置覆盖层的自定义样式，可以是任意CSS样式属性或其他自定义属性。

### ContentDivConfigType
```javascript
export type ContentDivConfigType = {
  create: (overlay: CzmCustomOverlay) => HTMLDivElement | null;
  update: (overlay: CzmCustomOverlay, contentDiv: HTMLDivElement) => void;
  destroy: (overlay: CzmCustomOverlay, contentDiv: HTMLDivElement) => void;
}
```
内容Div配置类型，用于自定义覆盖层内容区域的创建、更新和销毁逻辑。

### ContentDivConfigClass
```javascript
export interface ContentDivConfigClass extends Destroyable {
  getContainer(): HTMLDivElement | null;
}
```
可销毁的内容Div配置类接口，用于更复杂的内容管理场景。

## 开发注意事项

💡 **覆盖层位置和大小配置建议**

在使用CzmCustomOverlay创建自定义覆盖层时，请根据实际需求配置以下CSS属性：

### 配置说明

1. **position**: 推荐设置为 `'absolute'`，这样可以精确控制覆盖层在三维窗口中的位置
2. **位置属性**: 根据需要配置 `left`、`top`、`right`、`bottom`，指定覆盖层的位置
3. **尺寸属性**: 根据需要配置 `width` 和 `height`，或让内容自动撑开

### 推荐配置方式

参考系统默认的 `defaultContentDivConfig` 配置：

```javascript
{
  position: 'absolute',              // 推荐：绝对定位
  left: '50%',                       // 水平位置（50%表示居中）
  top: '50%',                        // 垂直位置（50%表示居中）
  transformOrigin: 'top left',       // 变换原点
  transform: 'translate(-50%, -50%)', // 实现精确居中
  width: '300px',                    // 宽度（可省略，让内容自动撑开）
  height: '200px',                   // 高度（可省略，让内容自动撑开）
  // ... 其他样式
}
```

⚠️ **覆盖层交互事件配置**

CzmCustomOverlay的容器默认上层节点的 `pointer-events` 已设置为 `none`，如果你需要交互操作（如监听点击事件），必须开启自身的 `pointer-events`：

### 交互配置说明

```javascript
{
  pointerEvents: 'auto'  // 或 'all'，启用鼠标事件交互
}
```

### 重要说明

- 覆盖层的主窗口是整个三维窗口
- 如果不配置位置和大小，覆盖层可能显示位置不符合预期
- 如果需要交互操作，必须设置 `pointerEvents: 'auto'` 或 `pointerEvents: 'all'`
- 推荐使用百分比定位（如 `left: 50%`）配合 `transform` 实现灵活布局
- 所有示例代码均已遵循此规范，请参考示例进行开发

## 使用示例

### 示例1：基础用法 - 控制显示和层级

```javascript
// 创建覆盖层对象
const overlay = g_czmApps[0].createObjFromClass(
  czm_earth3d_2025.czm_earth3d_core.CzmCustomOverlay
);

// 显示/隐藏覆盖层
overlay.show = true;
// overlay.show = false;

// 设置层级
overlay.zIndex = 100;
```
**说明**：展示最基本的使用方式，如何创建和控制覆盖层的显示

### 示例2：自定义内容 - 使用contentDivConfig

```javascript
const overlay = g_czmApps[0].createObjFromClass(
  czm_earth3d_2025.czm_earth3d_core.CzmCustomOverlay
);

let titleElement;

overlay.contentDivConfig = {
  create: (overlay) => {
    const contentDiv = document.createElement('div');
    contentDiv.style.position = 'absolute';
    contentDiv.style.left = '50%';
    contentDiv.style.top = '50%';
    contentDiv.style.transformOrigin = 'top left';
    contentDiv.style.transform = 'translate(-50%, -50%)';
    contentDiv.style.width = '300px';
    contentDiv.style.height = '200px';
    contentDiv.style.padding = '10px';
    contentDiv.style.pointerEvents = 'auto';
    contentDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    contentDiv.style.color = 'white';
    contentDiv.style.borderRadius = '4px';

    titleElement = document.createElement('h3');
    titleElement.style.margin = '0 0 10px 0';
    contentDiv.appendChild(titleElement);

    return contentDiv;
  },
  update: (overlay, contentDiv) => {
    const { style } = overlay;
    if (style && style.title) {
      titleElement.innerText = style.title;
    }
    contentDiv.style.display = overlay.show ? 'block' : 'none';
    contentDiv.style.zIndex = overlay.zIndex.toString();
  },
  destroy: (overlay, contentDiv) => {
    contentDiv.removeChild(titleElement);
  }
};

// 设置样式触发更新
overlay.style = { title: '我的覆盖层' };
```
**说明**：展示contentDivConfig的基本用法，以及如何通过style属性来更新内容

### 示例3：信息弹出框 - 使用可销毁类

```javascript
class PopupDiv {
  constructor(overlay) {
    this.overlay = overlay;
    this._destroyed = false;

    this._container = document.createElement('div');
    this._container.style.position = 'absolute';
    this._container.style.left = '50%';
    this._container.style.top = '50%';
    this._container.style.transformOrigin = 'top left';
    this._container.style.transform = 'translate(-50%, -50%)';
    this._container.style.width = '300px';
    this._container.style.padding = '15px';
    this._container.style.pointerEvents = 'auto';
    this._container.style.backgroundColor = 'white';
    this._container.style.borderRadius = '8px';
    this._container.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.15)';

    // 监听显示状态和内容变化
    this._showUnwatch = this.overlay.showChanged.on(() => {
      this._container.style.display = this.overlay.show ? 'block' : 'none';
    });

    this._styleUnwatch = this.overlay.styleChanged.on(() => {
      const { style } = this.overlay;
      if (style && style.content) {
        this._container.innerHTML = style.content;
      }
    });
  }

  getContainer() {
    return this._container;
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    if (this._showUnwatch) {
      this._showUnwatch();
    }
    if (this._styleUnwatch) {
      this._styleUnwatch();
    }
  }
}

// 使用可销毁类创建弹出框
const popup = g_czmApps[0].createObjFromClass(
  czm_earth3d_2025.czm_earth3d_core.CzmCustomOverlay, {
    id: 'popup-1',
    name: '信息弹出框'
  }
);

popup.setContentDivConfigByDisposableClass(() => new PopupDiv(popup));

// 设置弹出框内容
popup.style = {
  content: `
    <h4 style="margin: 0 0 10px 0; color: #333;">位置信息</h4>
    <p style="margin: 0; color: #666;">经度: 116.39</p>
    <p style="margin: 5px 0 0 0; color: #666;">纬度: 39.9</p>
  `
};
```
**说明**：展示如何使用可销毁类来管理更复杂的覆盖层，包括事件监听和资源清理

### 示例4：事件交互 - 使用可销毁类

```javascript
class InteractiveDiv {
  constructor(overlay) {
    this.overlay = overlay;
    this._destroyed = false;

    this._container = document.createElement('div');
    this._container.style.position = 'absolute';
    this._container.style.left = '20px';
    this._container.style.top = '20px';
    this._container.style.width = '200px';
    this._container.style.padding = '10px';
    this._container.style.pointerEvents = 'auto';
    this._container.style.backgroundColor = 'white';
    this._container.style.cursor = 'pointer';
    this._container.style.borderRadius = '4px';
    this._container.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
    this._container.innerText = '点击我';

    // 绑定点击事件
    this._clickHandler = () => {
      this.overlay.eventFromInner.emit('click', { timestamp: Date.now() });
    };
    this._container.addEventListener('click', this._clickHandler);

    // 监听来自外部的事件
    this._eventUnwatch = this.overlay.eventToInner.on((...args) => {
      console.log('收到外部事件:', args);
      if (args[0] === 'updateText' && args[1] && args[1].text) {
        this._container.innerText = args[1].text;
      }
    });

    // 监听显示状态
    this._showUnwatch = this.overlay.showChanged.on(() => {
      this._container.style.display = this.overlay.show ? 'block' : 'none';
    });
  }

  getContainer() {
    return this._container;
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    this._container.removeEventListener('click', this._clickHandler);

    if (this._eventUnwatch) {
      this._eventUnwatch();
    }
    if (this._showUnwatch) {
      this._showUnwatch();
    }
  }
}

// 使用可销毁类创建交互式覆盖层
const overlay = g_czmApps[0].createObjFromClass(
  czm_earth3d_2025.czm_earth3d_core.CzmCustomOverlay
);

overlay.setContentDivConfigByDisposableClass(() => new InteractiveDiv(overlay));

// 监听覆盖层内部事件
overlay.eventFromInner.on((...args) => {
  console.log('接收到覆盖层事件:', args);
});

// 发送事件给覆盖层
overlay.emitEventToInner('updateText', { text: '新文本' });
```
**说明**：展示如何使用可销毁类来处理事件交互，包括发送事件和接收事件。注意：必须设置 `pointerEvents: 'auto'` 才能接收点击事件

## 最佳实践

1. **资源清理**：在destroy方法中务必清理所有创建的DOM元素和事件监听器
2. **性能优化**：避免在update回调中进行昂贵的DOM操作，使用样式类而不是直接操作样式
3. **事件管理**：合理使用eventFromInner和eventToInner进行双向通信
4. **层级控制**：为不同类型的覆盖层设置合理的zIndex值
5. **pointer-events配置**：如果覆盖层需要交互操作，必须设置 `pointerEvents: 'auto'` 或 `pointerEvents: 'all'`
6. **推荐使用可销毁类**：对于需要管理DOM、事件监听器或第三方组件的覆盖层，强烈推荐使用setContentDivConfigByDisposableClass方法，这样可以更好地封装逻辑并确保资源正确清理

## 相关类

- `CzmCustomOverlayImpl` - 覆盖层实现类
- `CzmCustomOverlaysManager` - 覆盖层管理器
- `CzmEChartsOverlay` - 基于CzmCustomOverlay的ECharts覆盖层实现

---

本文档最后更新于 2026-04-01
