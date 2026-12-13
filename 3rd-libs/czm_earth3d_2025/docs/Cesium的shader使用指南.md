# Cesium Shader使用指南

## 概述

Cesium提供了强大的自定义着色器（CustomShader）功能，允许开发者通过编写GLSL着色器代码来自定义3D Tiles、Model和VoxelPrimitive的外观。本指南详细介绍了Cesium中shader的使用方法、内置uniform变量、函数和常量。

## 目录

1. [CustomShader基本用法](#customshader基本用法)
2. [内置Uniform变量](#内置uniform变量)
3. [内置函数](#内置函数)
4. [内置常量](#内置常量)
5. [内置结构体](#内置结构体)
6. [Varyings使用](#varyings使用)
7. [Feature IDs和Metadata](#feature-ids和metadata)
8. [示例代码](#示例代码)

## CustomShader基本用法

### 创建CustomShader

```javascript
const customShader = new Cesium.CustomShader({
    // 顶点着色器代码
    vertexShaderText: `
        void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
            // 自定义顶点着色器逻辑
        }
    `,
    
    // 片元着色器代码
    fragmentShaderText: `
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
            // 自定义片元着色器逻辑
        }
    `,
    
    // Uniform变量定义
    uniforms: {
        myUniform: {
            type: Cesium.UniformType.FLOAT,
            value: 1.0
        }
    },
    
    // Varyings定义
    varyings: {
        myVarying: Cesium.VaryingType.VEC3
    },
    
    // 着色器模式
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL
});
```

### 应用CustomShader

```javascript
// 应用到3D Tiles
const tileset = new Cesium.Cesium3DTileset({
    url: 'path/to/tileset.json',
    customShader: customShader
});

// 应用到Model
const model = Cesium.Model.fromGltf({
    url: 'path/to/model.gltf',
    customShader: customShader
});

// 应用到VoxelPrimitive
const voxelPrimitive = new Cesium.VoxelPrimitive({
    customShader: customShader
});
```

## 内置Uniform变量

Cesium提供了大量内置uniform变量，可以直接在着色器中使用。

### 矩阵相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_model` | `mat4` | 模型矩阵（模型坐标到世界坐标） |
| `czm_modelView` | `mat4` | 模型视图矩阵 |
| `czm_projection` | `mat4` | 投影矩阵 |
| `czm_modelViewProjection` | `mat4` | 模型视图投影矩阵 |
| `czm_modelViewProjectionRelativeToEye` | `mat4` | 相对于眼睛的模型视图投影矩阵 |
| `czm_modelViewRelativeToEye` | `mat4` | 相对于眼睛的模型视图矩阵 |
| `czm_inverseModel` | `mat4` | 模型矩阵的逆矩阵 |
| `czm_inverseModelView` | `mat4` | 模型视图矩阵的逆矩阵 |
| `czm_inverseProjection` | `mat4` | 投影矩阵的逆矩阵 |
| `czm_inverseModelViewProjection` | `mat4` | 模型视图投影矩阵的逆矩阵 |
| `czm_inverseNormal` | `mat3` | 法线矩阵的逆矩阵 |
| `czm_inverseNormal3D` | `mat3` | 3D法线矩阵的逆矩阵 |
| `czm_inverseTemeToPseudoFixed` | `mat3` | TEME到伪固定坐标系的逆旋转矩阵 |

### 视口和相机相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_viewport` | `vec4` | 视口参数（x, y, width, height） |
| `czm_viewportTransformation` | `mat4` | 视口变换矩阵 |
| `czm_frustumPlanes` | `vec4` | 视锥体平面距离（左、右、下、上） |
| `czm_entireFrustum` | `vec2` | 整个视锥体的近远裁剪面距离 |
| `czm_currentFrustum` | `vec2` | 多视锥体渲染中单个视锥体的近远裁剪面距离 |
| `czm_viewerPositionWC` | `vec3` | 世界坐标系中的相机位置 |
| `czm_viewerPositionMCHigh` | `vec3` | 模型坐标中相机位置的高位部分 |
| `czm_viewerPositionMCLow` | `vec3` | 模型坐标中相机位置的低位部分 |

### 时间和帧相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_frameNumber` | `float` | 帧编号，每帧自动递增 |
| `czm_morphTime` | `float` | 2D/哥伦布视图与3D之间的过渡时间 |

### 光照相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_sunPositionWC` | `vec3` | 太阳在世界坐标系中的位置 |
| `czm_sunPositionColumbusView` | `vec3` | 太阳在哥伦布视图坐标系中的位置 |
| `czm_sunDirectionEC` | `vec3` | 太阳在眼坐标系中的方向向量 |
| `czm_sunDirectionWC` | `vec3` | 太阳在世界坐标系中的方向向量 |
| `czm_moonDirectionEC` | `vec3` | 月亮在眼坐标系中的方向向量 |
| `czm_lightDirectionEC` | `vec3` | 场景光源在眼坐标系中的方向向量 |
| `czm_lightDirectionWC` | `vec3` | 世界坐标系中的光源方向向量 |
| `czm_lightColor` | `vec3` | 光源颜色（适用于非HDR照明） |
| `czm_lightColorHdr` | `vec3` | HDR光源颜色 |

### 大气和雾效相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_atmosphereHsbShift` | `vec3` | 大气HSB颜色空间的颜色偏移 |
| `czm_atmosphereLightIntensity` | `float` | 用于计算大气颜色的光强度 |
| `czm_atmosphereRayleighCoefficient` | `vec3` | 大气瑞利散射系数 |
| `czm_atmosphereRayleighScaleHeight` | `float` | 瑞利散射尺度高度 |
| `czm_atmosphereMieCoefficient` | `vec3` | 大气米氏散射系数 |
| `czm_atmosphereMieScaleHeight` | `float` | 米氏散射尺度高度 |
| `czm_atmosphereMieAnisotropy` | `float` | 米氏散射的各向异性 |
| `czm_atmosphereDynamicLighting` | `float` | 动态照明使用的光源标识 |
| `czm_fogDensity` | `float` | 雾浓度 |
| `czm_fogVisualDensityScalar` | `float` | 雾视觉浓度标量 |
| `czm_fogMinimumBrightness` | `float` | 雾动态照明的最小亮度 |

### 椭球和几何相关Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_ellipsoidRadii` | `vec3` | 椭球半径 |
| `czm_ellipsoidInverseRadii` | `vec3` | 椭球半径倒数 |
| `czm_geometricToleranceOverMeter` | `float` | 每米的几何公差 |
| `czm_minimumDisableDepthTestDistance` | `float` | 禁用深度测试的最小距离 |

### 其他重要Uniform

| 变量名 | 类型 | 描述 |
|--------|------|------|
| `czm_sceneMode` | `float` | 当前场景模式的浮点表示 |
| `czm_pass` | `float` | 当前渲染通道 |
| `czm_backgroundColor` | `vec4` | 场景背景颜色 |
| `czm_brdfLut` | `sampler2D` | 基于图像照明计算的BRDF查找纹理 |
| `czm_environmentMap` | `samplerCube` | 环境贴图 |
| `czm_specularEnvironmentMaps` | `samplerCube` | 高光环境立方体贴图 |
| `czm_pixelRatio` | `float` | 画布坐标空间与像素空间的比率 |
| `czm_gamma` | `float` | 伽马校正值 |

## 内置函数

### 位置计算函数

#### `czm_computePosition()`
```glsl
// 返回模型坐标中相对于眼睛的位置，考虑当前场景模式
vec4 p = czm_computePosition();
```

#### `czm_translateRelativeToEye()`
```glsl
// 将高位和低位位置转换为相对于眼睛的坐标
vec4 p = czm_translateRelativeToEye(positionHigh, positionLow);
```

### 光照计算函数

#### `czm_phong()`
```glsl
// 使用Phong光照模型计算颜色
vec4 color = czm_phong(normalize(positionToEyeEC), material, czm_lightDirectionEC);
```

**重要说明：Cesium中`czm_phong`函数的特殊行为**

Cesium的`czm_phong`函数实现与标准Phong光照模型存在重要差异，开发者在使用时需要注意：

1. **漫反射计算的特殊性**：
   - 标准Phong模型中，漫反射强度计算为：`max(0, dot(N, L))`，其中N是法线，L是光源方向
   - Cesium的`czm_phong`函数中，漫反射计算使用了固定的方向向量（`vec3(0.0, 0.0, 1.0)`和`vec3(0.0, 1.0, 0.0)`），而不是传入的`lightDirectionEC`参数
   - 这意味着传入的光源方向参数对漫反射强度没有影响

2. **镜面反射的正确性**：
   - 镜面反射计算正确使用了传入的`lightDirectionEC`参数
   - 镜面反射强度计算为：`pow(max(0, dot(R, V)), shininess)`，其中R是反射光方向，V是视线方向

3. **实际影响**：
   - 当材质的`specular`值为0时（默认材质设置），由于漫反射使用固定方向，镜面反射项为0，传入的`lightDirectionEC`参数对最终颜色几乎没有影响
   - 只有在材质具有镜面反射特性（`specular > 0`）时，光源方向的变化才会影响最终渲染效果

4. **设计原因**：
   - 这种设计是Cesium为了简化3D地球场景的光照计算而采用的优化策略
   - 确保在3D地球场景中始终有基本的漫反射效果，避免因光源方向变化导致某些区域完全黑暗

5. **使用建议**：
   - 如果需要完全基于传入光源方向的Phong光照模型，建议使用自定义的光照函数实现
   - 对于需要动态光照效果的应用，确保材质设置了适当的`specular`值
   - 在调试光照效果时，注意检查材质的镜面反射属性设置

#### `czm_getLambertDiffuse()`
```glsl
// 计算Lambert漫反射
float diffuse = czm_getLambertDiffuse(lightDirectionEC, normalEC);
```

#### `czm_getSpecular()`
```glsl
// 计算镜面反射
float specular = czm_getSpecular(lightDirectionEC, toEyeEC, normalEC, shininess);
```

### 颜色处理函数

#### `czm_gammaCorrect()`
```glsl
// 伽马校正
vec3 linearColor = czm_gammaCorrect(srgbColor);
```

#### `czm_applyHSBShift()`
```glsl
// 应用HSB颜色偏移
vec3 shiftedColor = czm_applyHSBShift(originalColor, hsbShift, ignoreBlackPixels);
```

#### `czm_saturation()`
```glsl
// 调整饱和度
vec3 saturatedColor = czm_saturation(originalColor, saturationFactor);
```

### 几何计算函数

#### `czm_rayEllipsoidIntersectionInterval()`
```glsl
// 计算射线与椭球的交点区间
czm_raySegment intersection = czm_rayEllipsoidIntersectionInterval(ray, center, inverseRadii);
```

#### `czm_pointAlongRay()`
```glsl
// 计算射线上指定距离的点
vec3 point = czm_pointAlongRay(ray, distance);
```

#### `czm_geodeticSurfaceNormal()`
```glsl
// 计算测地表面法线
vec3 normal = czm_geodeticSurfaceNormal(position, center, inverseRadii);
```

### 纹理坐标函数

#### `czm_ellipsoidTextureCoordinates()`
```glsl
// 计算椭球纹理坐标
vec2 texCoords = czm_ellipsoidTextureCoordinates(normal);
```

#### `czm_decompressTextureCoordinates()`
```glsl
// 解压缩纹理坐标
vec2 texCoords = czm_decompressTextureCoordinates(compressedValue);
```

### 深度处理函数

#### `czm_writeLogDepth()`
```glsl
// 写入对数深度
czm_writeLogDepth();
```

#### `czm_packDepth()`
```glsl
// 打包深度值
float packedDepth = czm_packDepth(depth);
```

#### `czm_unpackDepth()`
```glsl
// 解包深度值
float depth = czm_unpackDepth(packedDepth);
```

### 条件判断函数

#### `czm_branchFreeTernary()`
```glsl
// 无分支条件选择
float result = czm_branchFreeTernary(condition, valueIfTrue, valueIfFalse);
```

#### `czm_backFacing()`
```glsl
// 判断是否为背面
if (czm_backFacing()) {
    // 背面处理逻辑
}
```

### 大气计算函数

#### `czm_computeAtmosphereColor()`
```glsl
// 计算大气颜色
vec4 atmosphereColor = czm_computeAtmosphereColor(ray, lightDirection, rayleighColor, mieColor, opacity);
```

#### `czm_computeScattering()`
```glsl
// 计算散射效果
czm_computeScattering(position, lightDirection, rayleighColor, mieColor, opacity);
```

## 内置常量

### 数学常量

| 常量名 | 值 | 描述 |
|--------|----|------|
| `czm_pi` | 3.141592653589793 | π值 |
| `czm_twoPi` | 6.283185307179586 | 2π值 |
| `czm_piOverTwo` | 1.5707963267948966 | π/2 |
| `czm_piOverFour` | 0.7853981633974483 | π/4 |
| `czm_piOverThree` | 1.0471975511965976 | π/3 |
| `czm_piOverSix` | 0.5235987755982988 | π/6 |
| `czm_threePiOver2` | 4.71238898038469 | 3π/2 |
| `czm_radiansPerDegree` | 0.017453292519943295 | 每度的弧度值 |
| `czm_degreesPerRadian` | 57.29577951308232 | 每弧度的度数值 |

### 精度常量

| 常量名 | 值 | 描述 |
|--------|----|------|
| `czm_epsilon1` | 0.1 | 精度常量1 |
| `czm_epsilon2` | 0.01 | 精度常量2 |
| `czm_epsilon3` | 0.001 | 精度常量3 |
| `czm_epsilon4` | 0.0001 | 精度常量4 |
| `czm_epsilon5` | 0.00001 | 精度常量5 |
| `czm_epsilon6` | 0.000001 | 精度常量6 |
| `czm_epsilon7` | 0.0000001 | 精度常量7 |
| `czm_infinity` | 5906376272000.0 | 无穷大值（太阳到冥王星的距离） |

### 场景模式常量

| 常量名 | 值 | 描述 |
|--------|----|------|
| `czm_sceneMode2D` | 2.0 | 2D场景模式 |
| `czm_sceneMode3D` | 3.0 | 3D场景模式 |
| `czm_sceneModeColumbusView` | 1.0 | 哥伦布视图场景模式 |
| `czm_sceneModeMorphing` | 0.0 | 场景模式过渡状态 |

### 渲染通道常量

| 常量名 | 值 | 描述 |
|--------|----|------|
| `czm_passCesium3DTile` | 0.0 | 3D Tiles渲染通道 |
| `czm_passCesium3DTileClassification` | 1.0 | 3D Tiles分类渲染通道 |
| `czm_passClassification` | 2.0 | 分类渲染通道 |
| `czm_passCompute` | 3.0 | 计算渲染通道 |
| `czm_passEnvironment` | 4.0 | 环境渲染通道 |
| `czm_passGlobe` | 5.0 | 地球渲染通道 |
| `czm_passOpaque` | 6.0 | 不透明渲染通道 |
| `czm_passOverlay` | 7.0 | 覆盖层渲染通道 |
| `czm_passTranslucent` | 8.0 | 半透明渲染通道 |

## 内置结构体

### czm_material

材质结构体，用于光照计算：

```glsl
struct czm_material {
    vec3 diffuse;      // 漫反射颜色
    float specular;    // 镜面反射强度
    float shininess;   // 光泽度
    vec3 normal;       // 法线向量
    vec3 emission;     // 自发光颜色
    float alpha;       // 透明度
};
```

### czm_materialInput

材质输入结构体：

```glsl
struct czm_materialInput {
    float s;                    // 1D纹理坐标
    vec2 st;                   // 2D纹理坐标
    vec3 str;                  // 3D纹理坐标
    vec3 normalEC;             // 眼坐标系中的法线
    mat3 tangentToEyeMatrix;   // 切线空间到眼坐标系的变换矩阵
    vec3 positionToEyeEC;      // 片段到眼睛的向量
    float height;              // 高度（仅地球材质）
    float slope;               // 坡度（仅地球材质）
    float aspect;              // 坡向（仅地球材质）
    float waterMask;           // 水掩码（仅地球材质）
};
```

### czm_ray

射线结构体：

```glsl
struct czm_ray {
    vec3 origin;     // 射线起点
    vec3 direction;  // 射线方向
};
```

### czm_raySegment

射线段结构体：

```glsl
struct czm_raySegment {
    float start;  // 起点距离
    float stop;   // 终点距离
};
```

### czm_depthRangeStruct

深度范围结构体：

```glsl
struct czm_depthRangeStruct {
    float near;  // 近裁剪面
    float far;   // 远裁剪面
};
```

## Varyings使用

### 定义Varyings

在CustomShader中定义varyings：

```javascript
const customShader = new Cesium.CustomShader({
    varyings: {
        myVarying: Cesium.VaryingType.VEC3,
        anotherVarying: Cesium.VaryingType.FLOAT
    }
});
```

### 在着色器中使用Varyings

顶点着色器：
```glsl
void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
    // 设置varying值
    vsOutput.attributes.myVarying = vec3(1.0, 0.0, 0.0);
    vsOutput.attributes.anotherVarying = 0.5;
}
```

片元着色器：
```glsl
void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
    // 使用varying值
    vec3 color = fsInput.attributes.myVarying;
    float factor = fsInput.attributes.anotherVarying;
    
    material.diffuse = color * factor;
}
```

## Feature IDs和Metadata

### EXT_mesh_features/EXT_instance_features

在着色器中访问feature IDs：

```glsl
// 通过索引访问
int featureId = featureId_0;

// 通过label访问（如果定义了label）
int buildingId = building;
```

### EXT_feature_metadata

访问metadata属性：

```glsl
// 访问metadata属性
float height = metadata.height;
vec3 color = metadata.color;

// 访问metadata统计信息
float maxHeight = metadataStatistics.height.maxValue;
```

### 属性ID转换规则

Cesium会自动将属性ID转换为GLSL兼容的标识符：
- 非字母数字字符替换为下划线
- 移除`gl_`前缀
- 数字开头添加下划线

## 示例代码

### 基础颜色修改

```javascript
const customShader = new Cesium.CustomShader({
    fragmentShaderText: `
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
            // 修改漫反射颜色为红色
            material.diffuse = vec3(1.0, 0.0, 0.0);
            
            // 基于高度调整透明度
            float height = fsInput.attributes.positionMC.y;
            material.alpha = clamp(height / 100.0, 0.0, 1.0);
        }
    `,
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL
});
```

### 基于时间的动画

```javascript
const customShader = new Cesium.CustomShader({
    uniforms: {
        time: {
            type: Cesium.UniformType.FLOAT,
            value: 0.0
        }
    },
    fragmentShaderText: `
        uniform float time;
        
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
            // 基于时间创建脉动效果
            float pulse = sin(time * 2.0) * 0.5 + 0.5;
            material.diffuse = vec3(pulse, 0.0, 1.0 - pulse);
        }
    `,
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL
});

// 在动画循环中更新uniform
Cesium.requestAnimationFrame(function animate() {
    customShader.uniforms.time.value = Date.now() / 1000;
    Cesium.requestAnimationFrame(animate);
});
```

### 高级光照效果

```javascript
const customShader = new Cesium.CustomShader({
    fragmentShaderText: `
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
            // 获取法线和视线方向
            vec3 normal = normalize(fsInput.attributes.normalEC);
            vec3 toEye = normalize(fsInput.attributes.positionToEyeEC);
            
            // 计算漫反射
            float diffuse = max(dot(normal, czm_lightDirectionEC), 0.0);
            
            // 计算镜面反射
            vec3 reflectDir = reflect(-czm_lightDirectionEC, normal);
            float specular = pow(max(dot(toEye, reflectDir), 0.0), 32.0);
            
            // 组合光照效果
            vec3 ambient = material.diffuse * 0.1;
            vec3 diffuseColor = material.diffuse * diffuse * czm_lightColor;
            vec3 specularColor = material.specular * specular * czm_lightColor;
            
            material.diffuse = ambient + diffuseColor + specularColor;
        }
    `,
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL
});
```

### 地形高度着色

```javascript
const customShader = new Cesium.CustomShader({
    fragmentShaderText: `
        void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
            // 基于高度着色
            float height = fsInput.attributes.height;
            
            if (height < 0.0) {
                // 水下区域 - 蓝色
                material.diffuse = vec3(0.0, 0.0, 1.0);
            } else if (height < 100.0) {
                // 低海拔 - 绿色
                material.diffuse = vec3(0.0, 1.0, 0.0);
            } else if (height < 500.0) {
                // 中海拔 - 黄色
                material.diffuse = vec3(1.0, 1.0, 0.0);
            } else {
                // 高海拔 - 红色
                material.diffuse = vec3(1.0, 0.0, 0.0);
            }
        }
    `,
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL
});
```

## 最佳实践

1. **性能优化**：避免在着色器中进行复杂的数学运算，尽量使用内置函数
2. **内存管理**：合理使用varyings，避免传递过多数据
3. **兼容性**：考虑不同GPU的着色器限制
4. **调试**：使用简单的颜色输出进行调试
5. **文档**：为自定义着色器添加详细注释

## 常见问题

### Q: 如何调试自定义着色器？
A: 可以使用简单的颜色输出进行调试，例如将特定值映射为颜色：

```glsl
material.diffuse = vec3(height / 100.0, 0.0, 0.0);
```

### Q: 如何处理不同场景模式？
A: 使用`czm_sceneMode`变量进行条件判断：

```glsl
if (czm_sceneMode == czm_sceneMode3D) {
    // 3D模式特定逻辑
} else if (czm_sceneMode == czm_sceneMode2D) {
    // 2D模式特定逻辑
}
```

### Q: 如何访问纹理？
A: 使用内置的sampler uniform变量，如`czm_environmentMap`，或定义自己的sampler uniform。

## 总结

Cesium的CustomShader功能提供了强大的自定义渲染能力。通过合理使用内置uniform变量、函数和常量，开发者可以创建各种复杂的视觉效果。本指南涵盖了Cesium shader的核心概念和使用方法，为开发者提供了完整的参考。

---

*本文档基于Cesium源码分析编写，适用于Cesium 1.xx版本。具体API可能随版本更新而变化，请参考官方文档获取最新信息。*