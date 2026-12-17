# CzmCustomPrimitive

## 概述
CzmCustomPrimitive是一个高度可定制的3D图元实现,支持自定义顶点着色器、片元着色器、属性、索引等,用于创建各种自定义3D图形和效果。允许开发者完全控制渲染管线,适用于需要特殊渲染效果或自定义几何体的场景。

## 属性

### show
- **类型**: boolean
- **默认值**: true
- **描述**: 控制图元是否可见
- **事件**: showChanged

### allowPickingDepth
- **类型**: boolean
- **默认值**: true
- **描述**: 能否拾取深度
- **事件**: allowPickingDepthChanged

### maximumScale
- **类型**: number | null
- **默认值**: null
- **描述**: 限制模型在屏幕上的最大缩放比例
- **事件**: maximumScaleChanged

### minimumScale
- **类型**: number | null
- **默认值**: null
- **描述**: 限制模型在屏幕上的最小缩放比例
- **事件**: minimumScaleChanged

### pixelSize
- **类型**: number | null
- **默认值**: null
- **描述**: 控制模型在屏幕上的显示大小,单位为像素/米
- **事件**: pixelSizeChanged

### lbh
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 经度、纬度、高度位置
- **事件**: lbhChanged

### hpr
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 欧拉角,分别表示heading、pitch、roll,单位为度
- **事件**: hprChanged

### scale
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 在x、y、z轴上的缩放比例
- **事件**: scaleChanged

### modelMatrix
- **类型**: vmath.N16 | null
- **默认值**: null
- **描述**: 模型矩阵(16个数组组成的数组)
- **事件**: modelMatrixChanged

### localXyz
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 在ENU坐标空间下的位置偏移
- **事件**: localXyzChanged

### localHpr
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 在ENU坐标空间下的旋转偏移
- **事件**: localHprChanged

### localScale
- **类型**: vmath.N3 | null
- **默认值**: null
- **描述**: 在ENU坐标空间下的缩放偏移
- **事件**: localScaleChanged

### localModelMatrix
- **类型**: vmath.N16 | null
- **默认值**: null
- **描述**: 在ENU坐标空间下的模型矩阵
- **事件**: localModelMatrixChanged

### cull
- **类型**: boolean
- **默认值**: true
- **描述**: 是否开启裁剪
- **事件**: cullChanged

### boundingVolume
- **类型**: BoundingVolumeJsonType | null
- **默认值**: null
- **描述**: 图元的包围体,用于视锥体裁剪和碰撞检测
- **事件**: boundingVolumeChanged

### renderState
- **类型**: JsonValue
- **默认值**: null
- **描述**: 图元的渲染状态,包括深度测试、混合等WebGL渲染状态
- **事件**: renderStateChanged

### primitiveType
- **类型**: CzmPrimitiveType
- **默认值**: 'TRIANGLES'
- **描述**: 图元的几何类型
- **事件**: primitiveTypeChanged

### pass
- **类型**: CzmPassType
- **默认值**: 'TRANSLUCENT'
- **描述**: 图元的渲染通道
- **事件**: passChanged

### vertexShaderSource
- **类型**: string
- **默认值**: 默认顶点着色器代码
- **描述**: 图元的顶点着色器源代码
- **事件**: vertexShaderSourceChanged

### fragmentShaderSource
- **类型**: string
- **默认值**: 默认片元着色器代码
- **描述**: 图元的片段着色器源代码
- **事件**: fragmentShaderSourceChanged

### uniformMap
- **类型**: UniformMapType | null
- **默认值**: null
- **描述**: 着色器中使用的统一变量映射
- **事件**: uniformMapChanged

### attributes
- **类型**: AttributesType | null
- **默认值**: null
- **描述**: 顶点属性集合
- **事件**: attributesChanged

### indexTypedArray
- **类型**: IndexType | null
- **默认值**: null
- **描述**: 图元索引数组
- **事件**: indexTypedArrayChanged

### modelMatrixComputing
- **类型**: ModelMatrixComputing
- **描述**: 模型矩阵计算对象

### modelMatrixConfig
- **类型**: ModelMatrixComputing.OptConfigType
- **描述**: 模型矩阵配置
- **事件**: modelMatrixConfigChanged

### unitTexture
- **类型**: CzmTexture
- **描述**: 单位纹理对象

## 类型定义

### UniformType
```javascript
export type UniformType = number | [number, number] | [number, number, number] | [number, number, number, number] | { type: 'image', uri: string } | { type: 'texture', id: string };
```

### UniformMapType
```javascript
export type UniformMapType = { [k: string]: UniformType };
```

### AttributeType
```javascript
export type AttributeType = {
  typedArray: Float32Array | Float64Array | Int8Array | Uint8Array | Int16Array | Uint16Array | Int32Array | Uint32Array;
  componentsPerAttribute: 1 | 2 | 3 | 4;
  usage?: Cesium.BufferUsage;
  normalize?: boolean;
  offsetInBytes?: number;
  strideInBytes?: number;
  instanceDivisor?: number;
}
```

### AttributesType
```javascript
export type AttributesType = {
  [k: string]: AttributeType;
}
```

### IndexType
```javascript
export type IndexType = Uint8Array | Uint16Array | Uint32Array;
```

### BoundingVolumeJsonType
```javascript
export type BoundingVolumeJsonType = {
  type: 'BoundingSphere';
  data: { center: [number, number, number], radius: number };
} | {
  type: 'LocalBoundingSphere';
  data: { center: [number, number, number], radius: number };
} | {
  type: 'BoundingRectangle';
  data: [west: number, south: number, east: number, north: number];
} | {
  type: 'LocalAxisedBoundingBox';
  data: { min: [number, number, number]; max: [number, number, number]; };
};
```

### CzmPassType
```javascript
export type CzmPassType = 'ENVIRONMENT' | 'COMPUTE' | 'GLOBE' | 'TERRAIN_CLASSIFICATION' | 'CESIUM_3D_TILE' | 'CESIUM_3D_TILE_CLASSIFICATION' | 'CESIUM_3D_TILE_CLASSIFICATION_IGNORE_SHOW' | 'OPAQUE' | 'TRANSLUCENT' | 'OVERLAY' | 'NUMBER_OF_PASSES';
```

### CzmPrimitiveType
```javascript
export type CzmPrimitiveType = 'POINTS' | 'LINES' | 'LINE_LOOP' | 'LINE_STRIP' | 'TRIANGLES' | 'TRIANGLE_STRIP' | 'TRIANGLE_FAN';
```

### RenderStateOptions
```javascript
export interface RenderStateOptions {
  frontFace?: number;
  cull?: { enabled?: boolean; face?: 1028 | 1029 | 1032; };
  lineWidth?: number;
  polygonOffset?: { enabled?: boolean; factor?: number; units?: number; };
  scissorTest?: { enabled?: boolean; rectangle?: { x?: number; y?: number; width?: number; height?: number; }; };
  depthRange?: { near?: number; far?: number; };
  depthTest?: { enabled?: boolean; func?: 512 | 513 | 514 | 515 | 516 | 517 | 518 | 519; };
  colorMask?: { red?: boolean; green?: boolean; blue?: boolean; alpha?: boolean; };
  depthMask?: boolean;
  stencilMask?: number;
  blending?: { enabled?: boolean; color?: { red?: number; green?: number; blue?: number; alpha?: number; }; equationRgb?: BlendEquation; equationAlpha?: BlendEquation; functionSourceRgb?: BlendFunction; functionSourceAlpha?: BlendFunction; functionDestinationRgb?: BlendFunction; functionDestinationAlpha?: BlendFunction; };
  stencilTest?: { enabled?: boolean; frontFunction?: StencilFunction; backFunction?: StencilFunction; reference?: number; mask?: number; frontOperation?: { fail?: StencilOperation; zFail?: StencilOperation; zPass?: StencilOperation; }; backOperation?: { fail?: StencilOperation; zFail?: StencilOperation; zPass?: StencilOperation; }; };
  sampleCoverage?: { enabled?: boolean; value?: number; invert?: boolean; };
}
```

## 特殊功能
- 自定义着色器:支持自定义顶点和片元着色器
- 模型矩阵变换:支持位置、旋转、缩放变换
- 边界体积计算:支持多种包围体类型
- 多种图元类型:支持点、线、三角形等几何类型
- 渲染通道控制:支持指定渲染通道
- 阴影投射和接收:支持深度检测和拾取
- 场景模式自适应:支持 2D(SCENE2D)与哥伦布视图(COLUMBUS_VIEW)模式下的自动显示

## 场景模式支持(2D / 哥伦布视图)

CzmCustomPrimitive 支持在 Cesium 的三种场景模式下正确显示:

- **SCENE3D(3D 模式)**:使用真实的三维地心地固坐标系(ECEF)渲染。
- **SCENE2D(2D 模式)**:把地球展开为平面地图,使用正交投影渲染。
- **COLUMBUS_VIEW(哥伦布视图 / 2.5D)**:地图为平面但可斜视,地表以上保留高度。

在 2D / 哥伦布视图模式下,Cesium 并不在 ECEF 坐标系里渲染,而是切换到一个全新的"投影世界坐标系"(地图铺平在 X=0 平面,实际的二维内容位于 Y-Z 平面)。本组件会在每帧渲染时自动检测当前场景模式,并将 ECEF 的 `modelMatrix` 与包围体投影到该坐标系,因此**无需任何额外配置即可在 2D / 哥伦布模式下正常显示,且模式切换时自动平滑过渡**。

### 着色器中的场景模式 uniform

底层会向自定义着色器注入一个 uniform,可在顶点 / 片元着色器中读取以适配不同模式:

| uniform | 类型 | 取值 |
|---------|------|------|
| `u_sceneMode` | float | `1.0` = COLUMBUS_VIEW<br>`2.0` = SCENE2D<br>`3.0` = SCENE3D |

```glsl
uniform float u_sceneMode;
void main() {
  if (u_sceneMode < 2.5) {
    // 2D 或哥伦布视图:可在此做简化处理(如忽略高度、简化光照)
  } else {
    // 3D 模式:完整的三维计算
  }
}
```

### 注意事项与限制

- **包围体类型**:目前仅 `BoundingSphere` / `LocalBoundingSphere` 在 2D 模式下做了正确的投影并参与视锥剔除;其他类型(`BoundingRectangle`、`OrientedBoundingBox` 等)在 2D 模式下会自动**关闭剔除**(`cull = false`)以保证可见,但可能带来一定的性能开销。
- **投影精度**:`modelMatrix` 的 2D 投影采用一阶线性化(差分近似)实现,对相对地球尺寸较小的物体精度足够;若物体跨度极大(接近大陆级别),边缘可能出现轻微偏差。
- **模式切换**:无需手动处理,Cesium 的 morph(模式切换)完成后会在下一帧自动重新计算投影。

## 使用示例

### 创建基本三角形图元
```javascript
const { CzmCustomPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const primitive = g_czmApps[0].createObjFromClass(CzmCustomPrimitive);

// 设置位置
primitive.lbh = [116.39, 39.9, 0];

// 设置顶点属性
primitive.attributes = {
  position: {
    typedArray: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
    componentsPerAttribute: 3
  },
  normal: {
    typedArray: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
    componentsPerAttribute: 3
  }
};

// 设置索引
primitive.indexTypedArray = new Uint16Array([0, 1, 2]);

// 设置着色器
primitive.vertexShaderSource = `
in vec3 position;
in vec3 normal;
out vec3 v_normal;
void main() {
  v_normal = czm_normal * normal;
  gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
`;

primitive.fragmentShaderSource = `
in vec3 v_normal;
void main() {
  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float intensity = max(dot(normalize(v_normal), lightDir), 0.0);
  out_FragColor = vec4(vec3(intensity), 1.0);
}
`;

// 设置渲染状态
primitive.renderState = {
  depthTest: { enabled: true, func: 513 }
};
```

### 使用uniform和纹理
```javascript
const { CzmCustomPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const primitive = g_czmApps[0].createObjFromClass(CzmCustomPrimitive);

// 设置uniform变量
primitive.uniformMap = {
  'u_time': 1.0,
  'u_color': [1.0, 0.0, 0.0, 1.0],
  'u_diffuseMap': {
    type: 'image',
    uri: 'textures/diffuse.png'
  }
};

// 在着色器中使用uniform
primitive.fragmentShaderSource = `
uniform float u_time;
uniform vec4 u_color;
uniform sampler2D u_diffuseMap;
in vec2 v_st;
void main() {
  vec4 texColor = texture(u_diffuseMap, v_st);
  out_FragColor = texColor * u_color;
}
`;
```

### 设置包围体积
```javascript
const { CzmCustomPrimitive } = czm_earth3d_2025.czm_earth3d_core;
const primitive = g_czmApps[0].createObjFromClass(CzmCustomPrimitive);

// 世界坐标系包围球
primitive.boundingVolume = {
  type: 'BoundingSphere',
  data: {
    center: [116.3912, 39.9075, 100],
    radius: 1000
  }
};

// 或使用局部包围盒
primitive.boundingVolume = {
  type: 'LocalAxisedBoundingBox',
  data: {
    min: [-10, -10, -10],
    max: [10, 10, 10]
  }
};
```

### 重要提示
更新boundingVolume和renderState属性时必须创建新对象:
```javascript
// ❌ 错误的写法
let boundingVolume = primitive.boundingVolume || {};
boundingVolume.radius = 1000;
primitive.boundingVolume = boundingVolume; // 不会触发更新

// ✅ 正确的写法
let boundingVolume = { ...(primitive.boundingVolume || {}) };
boundingVolume.radius = 1000;
primitive.boundingVolume = boundingVolume; // 会触发更新
```
