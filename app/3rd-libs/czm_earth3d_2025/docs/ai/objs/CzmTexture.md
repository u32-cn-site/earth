# CzmTexture

## 概述
CzmTexture 是3D地球场景中的纹理对象，用于创建和管理纹理资源，支持多种图像格式和像素数据类型。纹理可应用于材质贴图、精灵、图标等多种用途，支持静态图像和动画播放。

## 属性

### enabled
- **类型**: boolean
- **默认值**: true
- **描述**: 纹理是否启用
- **事件**: enabledChanged

### showPreview
- **类型**: boolean
- **默认值**: false
- **描述**: 是否显示预览
- **事件**: showPreviewChanged

### size
- **类型**: [width: number, height: number] | null
- **默认值**: null
- **描述**: 纹理尺寸[宽度, 高度]，null表示未设置
- **事件**: sizeChanged

### pixelFormat
- **类型**: CzmPixelFormatType
- **默认值**: "RGBA"
- **描述**: 像素格式（如RGBA、RGB等）
- **事件**: pixelFormatChanged

### pixelDatatype
- **类型**: CzmTexture.PixelDatatype
- **默认值**: 'UNSIGNED_BYTE'
- **描述**: 像素数据类型
- **事件**: pixelDatatypeChanged

### flipY
- **类型**: boolean
- **默认值**: true
- **描述**: 是否垂直翻转纹理
- **事件**: flipYChanged

### uri
- **类型**: string
- **默认值**: ''
- **描述**: 纹理图像的URI地址
- **事件**: uriChanged

### uriType
- **类型**: CzmTexture.UriTypeType | null
- **默认值**: null
- **描述**: URI类型，null表示自动根据URL判断
- **事件**: uriTypeChanged

### crossOrigin
- **类型**: string | null
- **默认值**: ''
- **描述**: 跨域设置
- **事件**: crossOriginChanged

### autoplay
- **类型**: boolean
- **默认值**: true
- **描述**: 是否自动播放（针对动画纹理）
- **事件**: autoplayChanged

### loop
- **类型**: boolean
- **默认值**: true
- **描述**: 是否循环播放（针对动画纹理）
- **事件**: loopChanged

## 类型定义

```javascript
export namespace CzmTexture {
    export type UriTypeType = ComplexImageType;
    export type PixelDatatype = 'UNSIGNED_BYTE' | 'UNSIGNED_SHORT' | 'UNSIGNED_INT' | 'FLOAT' | 'HALF_FLOAT' | 'UNSIGNED_INT_24_8' | 'UNSIGNED_SHORT_4_4_4_4' | 'UNSIGNED_SHORT_5_5_5_1' | 'UNSIGNED_SHORT_5_6_5';
}
```

## 静态属性

### types
- **类型**: string[]
- **描述**: 支持的图像类型列表

### suffixTypes
- **类型**: string[]
- **描述**: 支持的文件后缀类型

### czmTexturePixelDatatype
- **类型**: string[]
- **描述**: 支持的像素数据类型列表

## 静态方法

### setFlvJsPath(path)
- **参数**:
  - path: string - FLV.js库路径
- **描述**: 设置FLV播放器库的路径

### setHlsJsPath(path)
- **参数**:
  - path: string - HLS.js库路径
- **描述**: 设置HLS播放器库的路径

## 实例方法

### reset()
- **描述**: 重置纹理到初始状态，清空URI、尺寸等属性

### copyTexture(params)
- **参数**:
  - params: CzmTextureCopyParams - 纹理复制参数
- **描述**: 从另一个纹理复制数据

### copyFromImage(image)
- **参数**:
  - image: HTMLImageElement - 图像元素
- **描述**: 从HTML图像元素复制纹理

### copyFromCanvas(canvas)
- **参数**:
  - canvas: HTMLCanvasElement - 画布元素
- **描述**: 从HTML画布元素复制纹理

### copyFromClipboard()
- **描述**: 从剪贴板复制图像到纹理

### copyFromClipboardWithButton()
- **描述**: 通过按钮交互从剪贴板复制图像

### setSample(index?)
- **参数**:
  - index: number (可选) - 示例索引
- **描述**: 设置示例纹理

### setUnitTexture(color)
- **参数**:
  - color: vmath.N4 - RGBA颜色值
- **描述**: 创建纯色单位纹理

### setUnitTextureTransparent()
- **描述**: 创建透明单位纹理

## 实例属性

### nativeTexture
- **类型**: Cesium.Texture
- **描述**: Cesium原生纹理对象
- **事件**: nativeTextureChanged

### complexImage
- **类型**: ComplexImage
- **描述**: 复合图像对象

### impl
- **类型**: CzmTextureImpl
- **描述**: 纹理实现对象

### staticUnitCanvas
- **类型**: HTMLCanvasElement
- **描述**: 静态单位画布

## 使用示例

```javascript
// 创建纹理对象
const { CzmTexture } = czm_earth3d_2025.czm_earth3d_core;
const texture = g_czmApps[0].createObjFromClass(CzmTexture);

// 从URL加载纹理
texture.uri = '${CzmEarth3DAssets}/images/icons/0.png';
texture.pixelFormat = 'RGBA';
texture.pixelDatatype = 'UNSIGNED_BYTE';
texture.flipY = true;

// 从图像复制纹理
const image = new Image();
image.src = 'path/to/image.jpg';
image.onload = () => {
    texture.copyFromImage(image);
};

// 从画布复制纹理
const canvas = document.createElement('canvas');
canvas.width = 256;
canvas.height = 256;
const ctx = canvas.getContext('2d');
ctx.fillStyle = 'red';
ctx.fillRect(0, 0, 256, 256);
texture.copyFromCanvas(canvas);

// 创建纯色纹理
texture.setUnitTexture([1.0, 0.0, 0.0, 1.0]); // 红色

// 创建透明纹理
texture.setUnitTextureTransparent();

// 动画纹理设置
texture.autoplay = true;
texture.loop = true;
texture.uri = 'path/to/animation.gif';

// 显示预览
texture.showPreview = true;

// 禁用纹理
texture.enabled = false;

// 重置纹理
texture.reset();
```
