# CzmCustomPrimitive 自定义图元使用指南

## 概述

CzmCustomPrimitive 是 CzmEarth3D 中用于创建自定义图元的核心类，它允许开发者通过自定义着色器、顶点属性、uniform变量等来创建各种复杂的三维图形。本指南将详细介绍如何使用 CzmCustomPrimitive 创建自定义图元。

## WebGL2 着色器规范说明

**重要提示**：Cesium 1.100 及以后版本使用 WebGL2，因此着色器代码必须适配 WebGL2 规范。主要变化包括：

- **变量声明**：使用 `in` 和 `out` 关键字代替 `attribute` 和 `varying`
- **片元输出**：使用 `out_FragColor` 代替 `gl_FragColor` 输出片元颜色，注意在片元着色器中不要声明 `out vec4 out_FragColor;`！因为Cesium已经在内部声明好了！
- **纹理函数**：使用 `texture()` 代替 `texture2D()`
- **版本声明**：WebGL2 自动使用 GLSL ES 3.00 版本，无需手动声明

本指南中的所有着色器示例均已按照 WebGL2 规范编写，确保与 Cesium 1.100+ 版本兼容。

## 目录

1. [基本概念](#基本概念)
2. [创建自定义图元](#创建自定义图元)
3. [着色器编程](#着色器编程)
4. [场景模式支持](#场景模式支持)
5. [顶点属性](#顶点属性)
6. [Uniform变量](#uniform变量)
7. [包围体](#包围体)
8. [渲染状态](#渲染状态)
9. [索引数组](#索引数组)
10. [高级功能](#高级功能)
11. [最佳实践](#最佳实践)
12. [注意事项](#注意事项)
13. [示例代码](#示例代码)

## 基本概念

CzmCustomPrimitive 允许开发者通过 WebGL 着色器语言（GLSL）编写自定义的顶点着色器和片元着色器，从而实现各种复杂的三维渲染效果。它提供了以下核心组件：

- **着色器（Shader）**：包括顶点着色器和片元着色器，用于控制图元的渲染效果。
- **顶点属性（Attributes）**：定义顶点的位置、法线、纹理坐标等属性。
- **Uniform变量（Uniforms）**：在着色器中使用的全局变量，如变换矩阵、颜色、纹理等。
- **包围体（Bounding Volume）**：用于空间查询和剔除优化。
- **渲染状态（Render State）**：控制渲染过程中的各种状态，如深度测试、面剔除等。
- **索引数组（Index Array）**：定义顶点之间的连接关系。

## 创建自定义图元

### 基本步骤

1. 创建 CzmCustomPrimitive 实例
2. 设置着色器源码
3. 定义顶点属性
4. 设置 uniform 变量
5. 配置包围体和渲染状态
6. 添加到场景中

### 示例代码

```javascript
// 获取 CzmCustomPrimitive 类
const { CzmCustomPrimitive } = czm_earth3d_2025.czm_earth3d_core;

// 创建自定义图元
const customPrimitive = app.createObjFromClass(CzmCustomPrimitive);

// 设置位置
customPrimitive.lbh = [116.3974, 39.9093, 0]; // 经度, 纬度, 高度

// 设置旋转和缩放
customPrimitive.hpr = [0, 0, 0]; // 航向, 俯仰, 翻滚
customPrimitive.scale = [1, 1, 1]; // 缩放比例

// 飞向该图元
customPrimitive.flyTo({
    duration: 1000
});
```

## 着色器编程

CzmEarth3D中使用的着色器最终是要交由Cesium来使用，所以需要符合Cesium的着色器规范。Cesium的shader使用请参考: [Cesium的shader使用指南](./Cesium的shader使用指南.md)。

### Uniform变量来源说明

在编写着色器代码时，必须特别注意uniform变量的来源。CzmCustomPrimitive中的uniform变量只有两个有效来源：

1. **Cesium内置变量**：Cesium提供的内置uniform变量，通常以`czm_`开头，如`czm_modelViewProjection`、`czm_modelView`、`czm_normal`等。
   - **重要**：Cesium内置的uniform变量无需在shader中声明，Cesium会自动为我们声明这些变量，直接使用即可。
   - 如果在shader中重复声明这些变量，可能会导致编译错误或运行时错误。

2. **自定义uniformMap**：通过CzmCustomPrimitive的`uniformMap`属性自定义的变量。
   - 这些变量必须在uniformMap中明确定义，并在shader中声明后才能使用。
   - 自定义变量通常不以`czm_`开头，以避免与Cesium内置变量冲突。

**重要原则**：在编写着色器代码时，应优先使用Cesium提供的内置变量、函数和宏，而不是自行计算。只有在Cesium没有提供所需功能时，才通过`uniformMap`自定义变量。

#### Cesium常用内置变量

- `czm_modelViewProjection`：模型视图投影矩阵
- `czm_modelView`：模型视图矩阵
- `czm_normal`：法线矩阵
- `czm_modelViewProjectionRelativeToEye`：相对于眼睛的模型视图投影矩阵

#### Cesium常用内置函数

- `czm_translateRelativeToEye`：相对于眼睛的平移变换
- `czm_phong`：Phong光照模型计算
- `czm_getMaterial`：获取材质
- `czm_getDefaultMaterial`：获取默认材质

#### Cesium常用宏

- `FLAT`：平面着色
- `FACE_FORWARD`：面朝前

### 顶点着色器

顶点着色器负责处理顶点的位置变换和其他顶点相关计算。

#### 默认顶点着色器示例

```glsl
in vec3 position;
in vec3 normal;

// 注意：Cesium内置的uniform变量（如czm_modelViewProjection、czm_normal等）无需在shader中声明，
// Cesium会自动为我们声明这些变量，直接使用即可
out vec3 v_normal;

void main() {
    v_normal = czm_normal * normal;
    gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
```

#### 完整顶点着色器示例

```glsl
in vec3 position;
in vec3 normal;
in vec2 textureCoordinates;

// 注意：Cesium内置的uniform变量（如czm_modelViewProjection、czm_normal等）无需在shader中声明，
// Cesium会自动为我们声明这些变量，直接使用即可
out vec3 v_normal;
out vec2 v_textureCoordinates;

void main() {
    v_normal = czm_normal * normal;
    v_textureCoordinates = textureCoordinates;
    gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
```

### 片元着色器

片元着色器负责处理像素的颜色计算。

#### 默认片元着色器示例

```glsl
in vec3 v_normal;

void main() {
    vec3 normal = normalize(v_normal);
    
    // 使用Cesium的Phong光照模型函数，而不是自行计算
    czm_materialInput materialInput;
    materialInput.normal = normal;
    
    // 使用Cesium内置函数czm_phong进行进行光照计算，只有镜面光能感受到光线方向变化，加载后效果会比较怪
    // out_FragColor = czm_phong(normalize(positionToEyeEC), material, czm_lightDirectionEC);
    // 自行计算漫反射，能看到光线方向变化
    float diffuse = max(dot(czm_lightDirectionEC, material.normal), 0.0);
    vec3 materialDiffuse = material.diffuse * 0.5;
    vec3 ambient = materialDiffuse;
    vec3 color = ambient + material.emission;
    color += materialDiffuse * diffuse * czm_lightColor;
    
    // 注意在片元着色器中不要声明 `out vec4 out_FragColor;`！因为Cesium已经在内部声明好了！
    out_FragColor = vec4(color, material.alpha);
}
```

#### 完整片元着色器示例（带光照和纹理）

```glsl
in vec3 v_normal;
in vec2 v_textureCoordinates;

uniform sampler2D u_image;
uniform vec4 u_color;

void main() {
    vec3 normal = normalize(v_normal);
    
    // 使用Cesium的材质输入结构
    czm_materialInput materialInput;
    materialInput.normal = normal;
    materialInput.textureCoordinates = v_textureCoordinates;
    materialInput.st = v_textureCoordinates;
    
    // 计算材质
    vec4 materialColor = u_color;
    if (u_image != null) {
        // 使用WebGL2规范的texture()函数，而不是texture2D()
        materialColor = texture(u_image, v_textureCoordinates) * u_color;
    }
    
    // 使用Cesium内置函数czm_phong进行进行光照计算，只有镜面光能感受到光线方向变化，加载后效果会比较怪
    // out_FragColor = czm_phong(normalize(positionToEyeEC), material, czm_lightDirectionEC);
    // 自行计算漫反射，能看到光线方向变化
    float diffuse = max(dot(czm_lightDirectionEC, material.normal), 0.0);
    vec3 materialDiffuse = material.diffuse * 0.5;
    vec3 ambient = materialDiffuse;
    vec3 color = ambient + material.emission;
    color += materialDiffuse * diffuse * czm_lightColor;
    
    // 注意在片元着色器中不要声明 `out vec4 out_FragColor;`！因为Cesium已经在内部声明好了！
    out_FragColor = vec4(color, material.alpha);
}
```

#### 着色器效果说明

在使用 CzmCustomPrimitive 时，选择合适的片元着色器对几何体的视觉效果至关重要：

##### 默认片元着色器特点

默认片元着色器通常采用纯色模式，直接应用颜色或纹理而不考虑光照效果。这种着色器的特点是：

- **渲染简单**：直接应用颜色或纹理，计算量小
- **性能较高**：不需要复杂的光照计算
- **视觉效果**：几何体可能看不出立体效果，缺乏光影变化
- **适用场景**：适用于不需要立体感的简单图形、图标或标记

##### 相对完整的片元着色器特点

相对完整的片元着色器包含光照计算，能够根据法线和光照方向计算出片元的颜色。这种着色器的特点是：

- **光影变化**：具备光照的明暗效果，几何体有明显的立体感
- **真实感强**：通过法线和光照方向计算，使几何体看起来更加真实
- **计算复杂**：需要进行法线计算、光照计算等，性能开销相对较大
- **适用场景**：适用于需要展示立体感的建筑物、地形、复杂模型等

##### 选择建议

- 如果您需要展示简单的平面图形或不需要立体感的元素，可以使用默认片元着色器
- 如果您需要展示具有立体感的几何体，特别是建筑物、地形等，建议使用相对完整的片元着色器
- 在性能敏感的场景中，可以考虑使用默认片元着色器以提高渲染性能
- 在视觉效果要求高的场景中，应使用相对完整的片元着色器以获得更好的视觉体验

### 设置着色器

```javascript
// 设置顶点着色器（使用Cesium内置变量，WebGL2规范）
customPrimitive.vertexShader = `
in vec3 position;
in vec3 normal;

// 注意：Cesium内置的uniform变量（如czm_modelViewProjection、czm_normal等）无需在shader中声明，
// Cesium会自动为我们声明这些变量，直接使用即可
out vec3 v_normal;

void main() {
    v_normal = czm_normal * normal;
    gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
`;

// 设置片元着色器（使用Cesium内置函数，WebGL2规范）
customPrimitive.fragmentShader = `
in vec3 v_normal;

void main() {
    vec3 normalEC = normalize(v_normal);
    
    // 使用Cesium内置结构czm_materialInput
    czm_materialInput materialInput;
    materialInput.normalEC = normalEC;
    materialInput.positionToEyeEC = positionToEyeEC;
    
    // 使用Cesium内置函数czm_getDefaultMaterial
    czm_material material = czm_getDefaultMaterial(materialInput);
    
    // 使用Cesium内置函数czm_phong进行进行光照计算，只有镜面光能感受到光线方向变化，加载后效果会比较怪
    // out_FragColor = czm_phong(normalize(positionToEyeEC), material, czm_lightDirectionEC);
    // 自行计算漫反射，能看到光线方向变化
    float diffuse = max(dot(czm_lightDirectionEC, material.normal), 0.0);
    vec3 materialDiffuse = material.diffuse * 0.5;
    vec3 ambient = materialDiffuse;
    vec3 color = ambient + material.emission;
    color += materialDiffuse * diffuse * czm_lightColor;
    
    // 注意在片元着色器中不要声明 `out vec4 out_FragColor;`！因为Cesium已经在内部声明好了！
    out_FragColor = vec4(color, material.alpha);
}
`;};
```

## 场景模式支持

CzmCustomPrimitive 支持 Cesium 的多种场景模式，包括 3D 模式（SCENE3D）、2D 模式（SCENE2D）和哥伦布视图（COLUMBUS_VIEW）。

### 场景模式概述

Cesium 提供三种主要的场景模式：

- **SCENE3D**：三维模式，使用透视投影，提供真实的立体地球视图
- **SCENE2D**：二维平面模式，使用正交投影，地球展开为平面地图
- **COLUMBUS_VIEW**：哥伦布视图，介于 2D 和 3D 之间的过渡模式

### 内置场景模式支持

CzmCustomPrimitive 通过内置的 `u_sceneMode` uniform 变量自动支持场景模式切换。该变量的值如下：

- `1.0`：哥伦布视图（COLUMBUS_VIEW）
- `2.0`：2D 模式（SCENE2D）
- `3.0`：3D 模式（SCENE3D）

**重要提示**：
- `u_sceneMode` 是系统内置的 uniform，**无需在着色器中声明**
- 系统会自动更新该值，无需手动设置
- 用户只需在着色器中使用该变量即可

### 在着色器中使用场景模式

#### 顶点着色器中的场景模式支持

在顶点着色器中，您可以根据场景模式调整坐标变换逻辑：

```glsl
in vec3 position;
in vec3 normal;

out vec3 v_positionEC;
out vec3 v_normalEC;

uniform float u_sceneMode;  // 系统内置，无需声明（Cesium 会自动声明）

void main() {
    if (u_sceneMode < 2.5) {
        // 2D 或哥伦布视图模式
        // 简化坐标转换：忽略或特殊处理 Z 轴
        vec2 pos2D = position.xy;
        vec4 pos2DWorld = vec4(pos2D, 0.0, 1.0);
        gl_Position = czm_modelViewProjection * pos2DWorld;
        
        v_positionEC = pos2DWorld.xyz;
        v_normalEC = normal;
    } else {
        // 3D 模式：完整的模型视图投影变换
        v_positionEC = (czm_modelView * vec4(position, 1.0)).xyz;
        v_normalEC = czm_normal * normal;
        gl_Position = czm_modelViewProjection * vec4(position, 1.0);
    }
}
```

#### 片元着色器中的场景模式支持

在片元着色器中，您可以根据场景模式调整光照计算：

```glsl
in vec3 v_positionEC;
in vec3 v_normalEC;

uniform float u_sceneMode;  // 系统内置，无需声明

void main() {
    vec3 normal = normalize(v_normalEC);
    
    if (u_sceneMode < 2.5) {
        // 2D 模式：简化光照计算
        vec3 lightDir = normalize(vec3(0.0, 0.0, 1.0));
        float diffuse = max(dot(normal, lightDir), 0.0);
        vec3 color = vec3(diffuse);
        out_FragColor = vec4(color, 1.0);
    } else {
        // 3D 模式：使用 Cesium 内置光照
        float diffuse = max(dot(czm_lightDirectionEC, normal), 0.0);
        vec3 color = vec3(diffuse) * czm_lightColor;
        out_FragColor = vec4(color, 1.0);
    }
}
```

### 场景模式切换示例

以下是如何在应用中切换场景模式：

```javascript
// 切换到 2D 模式
viewer.scene.morphTo2D(2.0);

// 切换到 3D 模式
viewer.scene.morphTo3D(2.0);

// 切换到哥伦布视图
viewer.scene.morphToColumbusView(2.0);

// 检查当前场景模式
const currentMode = viewer.scene.mode;
if (currentMode === Cesium.SceneMode.SCENE2D) {
    console.log('当前是 2D 模式');
} else if (currentMode === Cesium.SceneMode.SCENE3D) {
    console.log('当前是 3D 模式');
} else if (currentMode === Cesium.SceneMode.COLUMBUS_VIEW) {
    console.log('当前是哥伦布视图');
}
```

### 监听场景模式变化

您可以通过监听模式切换完成事件来响应场景模式变化：

```javascript
viewer.scene.morphComplete.addEventListener(() => {
    const mode = viewer.scene.mode;
    console.log('场景模式已切换至:', mode);
    
    // 您可以在这里执行模式切换后的操作
    // 比如更新 UI、调整参数等
});
```

### 2D 模式下的注意事项

在 2D 模式下使用 CzmCustomPrimitive 时，需要注意以下几点：

1. **Z 轴处理**：2D 模式下，Z 轴（高度）的处理方式与 3D 模式不同
   - 可以选择忽略 Z 轴值（设置为 0）
   - 或者将 Z 值映射到其他用途（如渲染顺序）

2. **坐标系统**：2D 模式使用平面坐标系，而非 ENU 立体坐标系
   - 确保您的着色器能正确处理坐标转换
   - 使用 `czm_modelViewProjection` 矩阵时注意它在不同模式下的行为

3. **深度测试**：2D 模式下的深度测试策略可能需要调整
   - 考虑使用 `LEQUAL` 而非 `LESS` 深度函数
   - 根据需要调整深度范围

4. **光照计算**：2D 模式下光照效果可能与 3D 模式不同
   - 简化光照计算以适应平面视图
   - 或者在 2D 模式下禁用复杂光照

### 最佳实践

1. **始终在着色器中处理场景模式**：即使当前只支持 3D 模式，也建议在着色器中添加场景模式判断，为未来扩展做准备

2. **使用内置 uniform**：优先使用 Cesium 内置的 `u_sceneMode`，而不是自行定义场景模式变量

3. **测试所有模式**：在开发过程中，测试您的图元在所有场景模式下的显示效果

4. **提供模式切换 UI**：为用户提供场景模式切换的界面，让用户可以根据需要选择合适的视图模式

### 限制和已知问题

1. **性能考虑**：在着色器中添加条件判断可能会略微影响性能，但通常影响很小

2. **兼容性**：确保您的着色器代码与 WebGL2 规范兼容

3. **过渡动画**：场景模式切换过程中的过渡动画可能导致图元短暂不可见，这是正常现象

## 顶点属性

顶点属性定义了每个顶点的数据，如位置、法线、纹理坐标等。

### 默认顶点属性示例

```javascript
// 定义顶点属性
const attributes = {
    position: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 顶点1
            0.0, 0.0, 0.0,
            // 顶点2
            1.0, 0.0, 0.0,
            // 顶点3
            0.0, 1.0, 0.0
        ])
    },
    normal: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 顶点1法线
            0.0, 0.0, 1.0,
            // 顶点2法线
            0.0, 0.0, 1.0,
            // 顶点3法线
            0.0, 0.0, 1.0
        ])
    },
    textureCoordinates: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 2,
        values: new Float32Array([
            // 顶点1纹理坐标
            0.0, 0.0,
            // 顶点2纹理坐标
            1.0, 0.0,
            // 顶点3纹理坐标
            0.0, 1.0
        ])
    }
};

// 设置顶点属性
customPrimitive.attributes = attributes;
```

### 属性类型规格

```javascript
// 单个属性类型
interface AttributeJsonType {
    componentDatatype: string; // 数据类型，如 "FLOAT", "UNSIGNED_BYTE" 等
    componentsPerAttribute: number; // 每个属性的组件数
    values: number[]; // 属性值数组
    normalize?: boolean; // 是否归一化，可选
    value?: number[]; // 单个值，可选
}

// 多个属性类型
interface AttributesJsonType {
    [name: string]: AttributeJsonType; // 属性名到属性类型的映射
}
```

### 顶点属性方向问题

在使用 CzmCustomPrimitive 创建自定义图元时，理解顶点属性中的方向问题至关重要，这直接影响到图元在三维地球中的正确显示。

#### ENU 坐标系

当您为图元指定 `lbh` 属性（经度、纬度、高度）时，系统会在该位置建立一个 ENU（East-North-Up）坐标架：

- **E (East)**: 东方向，对应坐标系的 +X 轴
- **N (North)**: 北方向，对应坐标系的 +Y 轴
- **U (Up)**: 上方向，对应坐标系的 +Z 轴

这意味着：
- X 轴正方向指向东方
- Y 轴正方向指向北方
- Z 轴正方向指向上方

#### 模型初始方向

模型的初始方向遵循以下规则：
- **forward（前向）**: 朝向北方（Y 轴正方向）
- **up（上向）**: 朝向上方（Z 轴正方向）

这一设定直接影响旋转参数的行为：
- 当 `heading`（航向角）为 0 时，模型朝向北方
- 当 `heading` 为 90 度时，模型朝向正东方
- 其他航向角依此类推，按顺时针方向旋转

#### 几何体构建注意事项

在构建几何体时，必须特别注意方向问题，以避免常见的显示错误：

1. **竖立几何体问题**: 如果不注意坐标系方向，原本应该竖立的几何体（如建筑物、塔等）可能会错误地显示为躺着的状态。
   
2. **方向一致性**: 确保几何体的构建方向与 ENU 坐标系一致，特别是：
   - 建筑物的高度应沿 Z 轴正方向延伸
   - 地面物体应正确对齐 XY 平面
   - 法线方向应与表面朝向一致

3. **旋转参数调整**: 根据模型的初始方向，正确设置 `hpr`（航向、俯仰、翻滚）参数：
   - `heading`: 控制绕 Z 轴的旋转，影响水平朝向
   - `pitch`: 控制绕 Y 轴的旋转，影响俯仰角度
   - `roll`: 控制绕 X 轴的旋转，影响翻滚角度

#### 实际应用示例

假设您要创建一个朝向北方的塔状结构：

```javascript
// 设置位置
customPrimitive.lbh = [116.3974, 39.9093, 0]; // 经度, 纬度, 高度

// 设置旋转和缩放
customPrimitive.hpr = [0, 0, 0]; // 航向0度朝北，俯仰0度，翻滚0度
customPrimitive.scale = [1, 1, 10]; // X和Y方向正常，Z方向放大10倍形成塔状

// 定义塔的顶点（注意高度沿Z轴正方向）
const positions = new Float32Array([
    // 底面
    -0.5, -0.5, 0.0,  // 左下后
     0.5, -0.5, 0.0,  // 右下后
     0.5,  0.5, 0.0,  // 右下前
    -0.5,  0.5, 0.0,  // 左下前
    
    // 顶面
    -0.5, -0.5, 1.0,  // 左上后
     0.5, -0.5, 1.0,  // 右上后
     0.5,  0.5, 1.0,  // 右上前
    -0.5,  0.5, 1.0   // 左上前
]);
```

通过正确理解和应用 ENU 坐标系及模型初始方向规则，您可以确保自定义图元在三维地球中正确显示，避免方向错误导致的显示问题。

## Uniform变量

Uniform变量是在着色器中使用的全局变量，如变换矩阵、颜色、纹理等。

### Uniform变量来源

在CzmCustomPrimitive中，uniform变量只有两个有效来源：

1. **Cesium内置变量**：Cesium提供的内置uniform变量，通常以`czm_`开头，如`czm_modelViewProjection`、`czm_modelView`、`czm_normal`等。这些变量由Cesium自动提供，无需通过uniformMap定义。
   - **重要**：Cesium内置的uniform变量无需在shader中声明，Cesium会自动为我们声明这些变量，直接使用即可。
   - 如果在shader中重复声明这些变量，可能会导致编译错误或运行时错误。

2. **自定义uniformMap**：通过CzmCustomPrimitive的`uniformMap`属性自定义的变量。这些变量需要在uniformMap中明确定义，然后在shader中声明后才能使用。
   - 自定义变量通常不以`czm_`开头，以避免与Cesium内置变量冲突。

**重要原则**：在编写着色器代码时，应优先使用Cesium提供的内置变量、函数和宏，而不是自行计算。只有在Cesium没有提供所需功能时，才通过`uniformMap`自定义变量。

### Cesium内置变量与自定义变量对比

| 变量类型 | Cesium内置变量 | 自定义变量 |
|---------|--------------|-----------|
| 定义方式 | Cesium自动提供 | 通过uniformMap定义 |
| 命名规则 | 通常以`czm_`开头 | 自定义命名 |
| 使用场景 | 通用变换、光照等 | 特殊功能、自定义效果 |
| 性能 | 优化过，性能高 | 需要额外传递，性能较低 |

### 默认UniformMap示例

```javascript
// 定义uniform变量
const uniformMap = {
    u_color: {
        type: 'vec4',
        value: [1.0, 0.0, 0.0, 1.0] // 红色
    },
    u_image: {
        type: 'image',
        uri: './path/to/texture.jpg'
    }
};

// 设置uniform变量
customPrimitive.setUniformMap(uniformMap);
```

**注意**：以上示例中的`u_color`和`u_image`是自定义变量，需要在uniformMap中定义。而Cesium内置变量如`czm_modelViewProjection`、`czm_normal`等无需定义，可直接在着色器中使用。

### 数值类型Uniform示例

```javascript
// 数值类型uniform
const uniformMap = {
    u_float: {
        type: 'float',
        value: 1.0
    },
    u_vec2: {
        type: 'vec2',
        value: [1.0, 2.0]
    },
    u_vec3: {
        type: 'vec3',
        value: [1.0, 2.0, 3.0]
    },
    u_vec4: {
        type: 'vec4',
        value: [1.0, 2.0, 3.0, 4.0]
    }
};

// 设置uniform变量
customPrimitive.setUniformMap(uniformMap);
```

### 数组类型Uniform示例

```javascript
// 数组类型uniform
const uniformMap = {
    u_floatArray: {
        type: 'float[]',
        value: [1.0, 2.0, 3.0, 4.0]
    },
    u_vec2Array: {
        type: 'vec2[]',
        value: [[1.0, 2.0], [3.0, 4.0]]
    },
    u_vec3Array: {
        type: 'vec3[]',
        value: [[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]
    },
    u_vec4Array: {
        type: 'vec4[]',
        value: [[1.0, 2.0, 3.0, 4.0], [5.0, 6.0, 7.0, 8.0]]
    }
};

// 设置uniform变量
customPrimitive.setUniformMap(uniformMap);
```

### 纹理类型Uniform示例

```javascript
// 纹理类型uniform
const uniformMap = {
    u_texture: {
        type: 'texture',
        id: 'my_texture_id' // 使用已加载纹理的ID
    }
};

// 设置uniform变量
customPrimitive.setUniformMap(uniformMap);
```

### Uniform类型规格

```javascript
// 单个uniform类型
type CzmCustomPrimitiveUniformType = 
    | number 
    | number[] 
    | { type: 'image', uri: string } 
    | { type: 'texture', id: string };

// 多个uniform类型
interface CzmCustomPrimitiveUniformMapType {
    [name: string]: CzmCustomPrimitiveUniformType; // uniform名到uniform类型的映射
}
```

**说明**：`{ type: 'image', uri: string }`用于通过URI加载图像资源，而`{ type: 'texture', id: string }`用于引用已加载的纹理对象。

## 包围体

包围体用于空间查询和剔除优化，定义了图元在三维空间中的边界。

### 默认BoundingVolume示例

```javascript
// 定义包围体
const boundingVolume = {
    type: 'LocalAxisedBoundingBox',
    min: [0, -1, 0],
    max: [1, 0, 0]
};

// 设置包围体
customPrimitive.boundingVolume = boundingVolume;
```

### BoundingVolume类型规格

```javascript
interface BoundingVolumeJsonType {
    type: 'BoundingSphere' | 'LocalBoundingSphere' | 'BoundingRectangle' | 'LocalAxisedBoundingBox';
    center?: number[]; // 中心点，BoundingSphere和LocalBoundingSphere使用
    radius?: number; // 半径，BoundingSphere和LocalBoundingSphere使用
    min?: number[]; // 最小点，LocalAxisedBoundingBox使用
    max?: number[]; // 最大点，LocalAxisedBoundingBox使用
    west?: number; // 西边界，BoundingRectangle使用
    south?: number; // 南边界，BoundingRectangle使用
    east?: number; // 东边界，BoundingRectangle使用
    north?: number; // 北边界，BoundingRectangle使用
}
```

### 包围体类型说明

- **BoundingSphere**：球体包围体，使用中心点和半径定义。
- **LocalBoundingSphere**：局部球体包围体，使用中心点和半径定义。
- **BoundingRectangle**：矩形包围体，使用经纬度范围定义。
- **LocalAxisedBoundingBox**：局部轴对齐包围盒，使用最小点和最大点定义，推荐使用。

### 自动计算包围体

```javascript
// 从顶点属性自动计算包围体
customPrimitive.computeLocalAxisedBoundingBoxFromAttribute('position');

// 从顶点属性设置包围体
customPrimitive.setLocalAxisedBoundingBoxFromAttribute('position');
```

## 渲染状态

渲染状态控制渲染过程中的各种状态，如深度测试、面剔除等。

### 默认渲染状态示例

```javascript
// 定义渲染状态
const renderState = {
    depthTest: {
        enabled: true
    },
    cull: {
        enabled: true,
        face: Cesium.CullFace.BACK
    },
    blending: {
        enabled: true,
        equationRgb: Cesium.BlendEquation.ADD,
        equationAlpha: Cesium.BlendEquation.ADD,
        functionSourceRgb: Cesium.BlendFunction.SOURCE_ALPHA,
        functionSourceAlpha: Cesium.BlendFunction.ONE,
        functionDestinationRgb: Cesium.BlendFunction.ONE_MINUS_SOURCE_ALPHA,
        functionDestinationAlpha: Cesium.BlendFunction.ONE_MINUS_SOURCE_ALPHA
    },
    depthMask: true,
    colorMask: {
        red: true,
        green: true,
        blue: true,
        alpha: true
    },
    stencilTest: {
        enabled: false
    },
    sampleCoverage: {
        enabled: false
    },
    scissorTest: {
        enabled: false
    }
};

// 设置渲染状态
customPrimitive.renderState = renderState;
```

### RenderState类型规格

```javascript
interface RenderStateOptions {
    frontFace?: Cesium.WindingOrder; // 正面缠绕顺序，默认为Cesium.WindingOrder.COUNTER_CLOCKWISE
    cull?: {
        enabled: boolean; // 是否启用面剔除，默认为false
        face?: Cesium.CullFace; // 剔除的面，默认为Cesium.CullFace.BACK
    };
    lineWidth?: number; // 线宽，在Windows系统上只能为1，默认为1
    polygonOffset?: {
        enabled: boolean; // 是否启用多边形偏移，默认为false
        factor?: number; // 多边形偏移因子，默认为0
        units?: number; // 多边形偏移单位，默认为0
    };
    scissorTest?: {
        enabled: boolean; // 是否启用剪裁测试，默认为false
        rectangle?: Cesium.BoundingRectangle; // 剪裁矩形，默认为new Cesium.BoundingRectangle()
    };
    depthRange?: {
        near: number; // 深度范围近值，默认为0
        far: number; // 深度范围远值，默认为1
    };
    depthTest?: {
        enabled: boolean; // 是否启用深度测试，默认为false
    };
    depthMask?: boolean; // 是否启用深度掩码，默认为true
    colorMask?: {
        red: boolean; // 是否启用红色通道，默认为true
        green: boolean; // 是否启用绿色通道，默认为true
        blue: boolean; // 是否启用蓝色通道，默认为true
        alpha: boolean; // 是否启用透明通道，默认为true
    };
    stencilTest?: {
        enabled: boolean; // 是否启用模板测试，默认为false
        frontOperation?: Cesium.StencilOperation; // 正面模板操作，默认为Cesium.StencilOperation.KEEP
        backOperation?: Cesium.StencilOperation; // 背面模板操作，默认为Cesium.StencilOperation.KEEP
        reference?: number; // 模板参考值，默认为0
        mask?: number; // 模板掩码，默认为0xff
    };
    sampleCoverage?: {
        enabled: boolean; // 是否启用采样覆盖，默认为false
        value?: number; // 采样覆盖值，默认为1.0
        invert?: boolean; // 是否反转采样覆盖，默认为false
    };
    blending?: {
        enabled: boolean; // 是否启用混合，默认为false
        color?: Cesium.BlendFunction; // 颜色混合函数，默认为Cesium.BlendFunction.ONE
        equationRgb?: Cesium.BlendEquation; // RGB混合方程，默认为Cesium.BlendEquation.ADD
        equationAlpha?: Cesium.BlendEquation; // Alpha混合方程，默认为Cesium.BlendEquation.ADD
        functionSourceRgb?: Cesium.BlendFunction; // RGB源混合函数，默认为Cesium.BlendFunction.ONE
        functionDestinationRgb?: Cesium.BlendFunction; // RGB目标混合函数，默认为Cesium.BlendFunction.ZERO
        functionSourceAlpha?: Cesium.BlendFunction; // Alpha源混合函数，默认为Cesium.BlendFunction.ONE
        functionDestinationAlpha?: Cesium.BlendFunction; // Alpha目标混合函数，默认为Cesium.BlendFunction.ZERO
    };
}
```

## 索引数组

索引数组定义了顶点之间的连接关系，用于控制图元的绘制方式。

### 默认索引数组示例

```javascript
// 定义索引数组
const indexTypedArray = {
    type: 'Uint16Array',
    array: [0, 1, 2, 3, 4, 5] // 三角形索引
};

// 设置索引数组
customPrimitive.indexTypedArray = indexTypedArray;
```

### 索引类型规格

```javascript
interface IndexJsonType {
    type: 'Uint8Array' | 'Uint16Array' | 'Uint32Array'; // 索引数据类型
    array: number[]; // 索引数组
}
```

### 索引类型说明

- **Uint8Array**：8位无符号整数数组，适用于小型图元。
- **Uint16Array**：16位无符号整数数组，适用于中型图元。
- **Uint32Array**：32位无符号整数数组，适用于大型图元。

### 图元类型与索引数组的关系

在WebGL2中，不同的图元类型（primitiveType）需要不同的顶点索引结构。CzmCustomPrimitive支持多种图元类型，包括TRIANGLES、LINES、POINTS等。当更改图元类型时，不能简单地修改primitiveType属性，还需要相应地调整索引数组结构。

#### 常见图元类型

- **TRIANGLES**：三角形图元，每3个索引定义一个三角形，是最常用的图元类型。
- **LINES**：线段图元，每2个索引定义一条线段，用于绘制边框或线框。
- **POINTS**：点图元，每个索引定义一个点，用于绘制点云或粒子效果。
- **TRIANGLE_STRIP**：三角形带图元，相邻三角形共享边，减少索引数量。
- **TRIANGLE_FAN**：三角形扇图元，所有三角形共享一个中心顶点。

#### 图元类型转换示例

当需要在不同图元类型之间转换时，特别是从TRIANGLES转换为LINES以显示几何体边框时，可以使用CzmCustomPrimitive提供的静态方法`triangleIndicesToLine`自动转换索引数组。

```javascript
// 创建自定义图元
const customPrimitive = app.createObjFromClass(CzmCustomPrimitive);

// 设置三角形索引
customPrimitive.indexTypedArray = {
    type: 'Uint16Array',
    array: [0, 1, 2, 3, 4, 5] // 两个三角形
};

// 默认使用TRIANGLES图元类型
customPrimitive.primitiveType = Cesium.PrimitiveType.TRIANGLES;

// 如果需要显示边框，可以转换为LINES图元类型
// 注意：不能直接修改primitiveType，需要同时转换索引数组
customPrimitive.primitiveType = Cesium.PrimitiveType.LINES;
customPrimitive.indexTypedArray = {
    type: 'Uint16Array',
    // 使用triangleIndicesToLine方法将三角形索引转换为线段索引
    array: CzmCustomPrimitive.triangleIndicesToLine([0, 1, 2, 3, 4, 5])
    // 转换后的索引数组为 [0, 1, 2, 1, 2, 0, 3, 4, 5, 4, 5, 3]
};
```

#### triangleIndicesToLine方法说明

`CzmCustomPrimitive.triangleIndicesToLine`是一个静态方法，用于将三角形索引数组自动转换为LINES图元类型的索引数组。该方法会遍历输入的三角形索引数组，为每个三角形生成3条线段的索引，确保几何体的边框能够正确显示。

该方法特别适用于以下场景：
1. 需要显示几何体的边框或线框效果
2. 在调试时查看几何体的结构
3. 创建线框与实体结合的混合渲染效果

使用该方法时，需要注意：
- 输入的索引数组长度必须是3的倍数，否则会收到警告
- 转换后的索引数组长度是原数组的2倍
- 该方法不会修改原始数组，而是返回一个新的数组

## 高级功能

### 双面渲染

```javascript
// 启用双面渲染
customPrimitive.cull.enabled = false;

// 或者设置双面渲染属性
customPrimitive.dsAttributes = customPrimitive.attributes;
customPrimitive.dsIndexTypedArray = customPrimitive.indexTypedArray;
```

### 交互式创建

```javascript
// 启动交互式创建流程
customPrimitive.create().then(() => {
    console.log('创建完成');
});

// 检查是否正在创建
console.log('是否正在创建:', customPrimitive.creating);

// 监听创建状态变化
const unwatchCreating = customPrimitive.creatingChanged.disposableOn((isCreating) => {
    console.log('创建状态变化:', isCreating);
});

// 不再需要监听时，调用返回的清理函数
// unwatchCreating();
```

### 调试功能

```javascript
// 显示包围体
customPrimitive.debugShowBoundingVolume = true;

// 显示视锥体重叠
customPrimitive.debugOverlappingFrustums = true;
```

### 拾取功能

```javascript
// 启用拾取
customPrimitive.allowPicking = true;

// 设置拾取深度
customPrimitive.allowPickingDepth = true;
```

## 最佳实践

### 性能优化

1. **使用合适的索引类型**：根据图元大小选择合适的索引类型，避免不必要的内存占用。
2. **优化包围体**：确保包围体紧密包围图元，提高剔除效率。
3. **合理设置渲染状态**：根据需求启用或禁用深度测试、面剔除等功能。
4. **批量更新**：避免频繁更新属性，尽量批量更新。

### 内存管理

1. **及时销毁**：不再使用的图元应及时销毁，释放内存。
2. **避免循环引用**：注意对象之间的引用关系，避免循环引用导致的内存泄漏。
3. **合理使用uniform变量**：避免定义过多的uniform变量，减少GPU内存占用。

### 代码组织

1. **模块化设计**：将着色器代码、顶点属性、uniform变量等组织成独立模块。
2. **类型检查**：使用TypeScript进行类型检查，减少运行时错误。
3. **注释清晰**：为复杂的着色器代码添加详细注释，提高可维护性。

## 注意事项

1. **着色器兼容性**：确保着色器代码与目标设备兼容，避免使用不支持的GLSL特性。
2. **数据类型匹配**：确保JavaScript中的数据类型与着色器中的数据类型匹配。
3. **坐标系转换**：注意CzmEarth3D使用的是经纬度坐标系，而着色器中使用的是笛卡尔坐标系。
4. **纹理加载**：确保纹理资源已正确加载，避免使用未加载的纹理。
5. **性能监控**：使用浏览器的性能分析工具监控渲染性能，及时优化瓶颈。
6. **顶点属性方向问题**：特别注意ENU坐标系（东-北-上）与模型初始方向的对应关系，避免几何体方向错误。记住X轴指向东方，Y轴指向北方，Z轴指向上方，以及模型初始前向为北，上向为上的规则。
7. **几何体索引顺序**：WebGL使用右手坐标系，三角形顶点应按逆时针顺序排列，以确保正面朝向观察者。错误的索引顺序会导致面朝向错误，可能使几何体不可见或渲染异常。在构建球体、圆锥体、圆环体等几何体时，必须确保所有三角形的顶点顺序符合逆时针规则。

## 文档和注释中的矛盾之处

在编写本指南过程中，发现以下文档和注释中的矛盾之处，需要后续确认：

1. **顶点着色器中的position类型**：在`shaderSource.ts`的注释中提到"vtxf使用double类型position计算但实际使用vec3 position"，存在类型不一致的情况。
2. **Uniform类型定义**：在`types.ts`中，`CzmCustomPrimitiveUniformType`支持`{ type: 'texture', id: string }`类型，但在`uniformMap.ts`的示例中只展示了`{ type: 'image', uri: string }`类型，两者关系不明确。
3. **包围体类型**：在`boundingVolume.ts`中提到"LocalAxisedBoundingBox被推荐使用"，但没有详细说明为什么推荐使用该类型而非其他类型。
4. **属性更新方式**：在`CzmCustomPrimitive.ts`中，`attributes`和`indexTypedArray`属性的注释强调"需整体赋值"，但没有说明是否支持局部更新。
5. **渲染状态配置**：在`renderState.ts`中提到"windows系统lineWidth只能为1"，但没有说明在其他系统上的限制情况。

## 示例代码

### 示例1：彩色三角形

以下是一个创建彩色三角形的完整示例：

```javascript
// 创建自定义图元
const customPrimitive = new CzmCustomPrimitive({
    id: 'coloredTriangle',
    name: '彩色三角形',
    lbh: [116.3974, 39.9093, 0], // 经度, 纬度, 高度
    hpr: [0, 0, 0], // 航向, 俯仰, 翻滚
    scale: [1, 1, 1] // 缩放
});

// 定义顶点属性
customPrimitive.attributes = {
    position: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 顶点1的位置 (x, y, z)
            0.0, 0.0, 0.0,
            // 顶点2的位置 (x, y, z)
            1.0, 0.0, 0.0,
            // 顶点3的位置 (x, y, z)
            0.0, 1.0, 0.0
        ])
    },
    normal: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 顶点1的法线 (nx, ny, nz)
            0.0, 0.0, 1.0,
            // 顶点2的法线 (nx, ny, nz)
            0.0, 0.0, 1.0,
            // 顶点3的法线 (nx, ny, nz)
            0.0, 0.0, 1.0
        ])
    },
    color: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 4,
        values: new Float32Array([
            // 顶点1的颜色 (r, g, b, a)
            1.0, 0.0, 0.0, 1.0, // 红色
            // 顶点2的颜色 (r, g, b, a)
            0.0, 1.0, 0.0, 1.0, // 绿色
            // 顶点3的颜色 (r, g, b, a)
            0.0, 0.0, 1.0, 1.0  // 蓝色
        ])
    }
};

// 定义uniform变量
customPrimitive.setUniformMap({
    u_time: {
        type: 'float',
        value: 0.0
    }
});

// 设置顶点着色器
customPrimitive.vertexShader = `
in vec3 position;
in vec3 normal;
in vec4 color;

// 注意：Cesium内置的uniform变量（如czm_modelViewProjection、czm_normal等）无需在shader中声明，
// Cesium会自动为我们声明这些变量，直接使用即可
out vec4 v_color;

void main() {
    v_color = color;
    gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
`;

// 设置片元着色器
customPrimitive.fragmentShader = `
in vec4 v_color;

uniform float u_time;

void main() {
    // 添加简单的颜色变化效果
    float pulse = sin(u_time) * 0.2 + 0.8;

    // 注意在片元着色器中不要声明 out vec4 out_FragColor！因为Cesium已经在内部声明好了！
    out_FragColor = v_color * pulse;
}
`;

// 设置包围体
customPrimitive.boundingVolume = {
    type: 'LocalAxisedBoundingBox',
    min: [0, 0, 0],
    max: [1, 1, 0]
};

// 设置渲染状态
customPrimitive.renderState = {
    depthTest: {
        enabled: true
    }
};

// 添加到场景
g_czmApp.scene.primitives.add(customPrimitive);

// 更新时间uniform
customPrimitive.update = function(frameState) {
    if (this.uniformMap && this.uniformMap.u_time) {
        this.uniformMap.u_time.value = frameState.time;
    }
};
```

### 示例2：带纹理的立方体

以下是一个创建带纹理立方体的完整示例：

```javascript
// 创建自定义图元
const customPrimitive = new CzmCustomPrimitive({
    id: 'texturedCube',
    name: '带纹理的立方体',
    lbh: [116.3974, 39.9093, 0], // 经度, 纬度, 高度
    hpr: [0, 0, 0], // 航向, 俯仰, 翻滚
    scale: [1, 1, 1] // 缩放
});

// 定义顶点属性
customPrimitive.attributes = {
    position: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 前面
            -0.5, -0.5,  0.5,
             0.5, -0.5,  0.5,
             0.5,  0.5,  0.5,
            -0.5,  0.5,  0.5,
            
            // 后面
            -0.5, -0.5, -0.5,
            -0.5,  0.5, -0.5,
             0.5,  0.5, -0.5,
             0.5, -0.5, -0.5,
            
            // 顶面
            -0.5,  0.5, -0.5,
            -0.5,  0.5,  0.5,
             0.5,  0.5,  0.5,
             0.5,  0.5, -0.5,
            
            // 底面
            -0.5, -0.5, -0.5,
             0.5, -0.5, -0.5,
             0.5, -0.5,  0.5,
            -0.5, -0.5,  0.5,
            
            // 右面
             0.5, -0.5, -0.5,
             0.5,  0.5, -0.5,
             0.5,  0.5,  0.5,
             0.5, -0.5,  0.5,
            
            // 左面
            -0.5, -0.5, -0.5,
            -0.5, -0.5,  0.5,
            -0.5,  0.5,  0.5,
            -0.5,  0.5, -0.5
        ])
    },
    normal: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 3,
        values: new Float32Array([
            // 前面法线
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            
            // 后面法线
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            
            // 顶面法线
            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0,
            
            // 底面法线
            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0,
            
            // 右面法线
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            
            // 左面法线
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0
        ])
    },
    textureCoordinates: {
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 2,
        values: new Float32Array([
            // 前面纹理坐标
            0.0, 0.0,
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0,
            
            // 后面纹理坐标
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0,
            0.0, 0.0,
            
            // 顶面纹理坐标
            0.0, 1.0,
            0.0, 0.0,
            1.0, 0.0,
            1.0, 1.0,
            
            // 底面纹理坐标
            1.0, 1.0,
            0.0, 1.0,
            0.0, 0.0,
            1.0, 0.0,
            
            // 右面纹理坐标
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0,
            0.0, 0.0,
            
            // 左面纹理坐标
            0.0, 0.0,
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0
        ])
    }
};

// 定义索引数组
customPrimitive.indices = new Uint16Array([
    // 前面
    0, 1, 2, 0, 2, 3,
    // 后面
    4, 5, 6, 4, 6, 7,
    // 顶面
    8, 9, 10, 8, 10, 11,
    // 底面
    12, 13, 14, 12, 14, 15,
    // 右面
    16, 17, 18, 16, 18, 19,
    // 左面
    20, 21, 22, 20, 22, 23
]);

// 定义uniform变量
customPrimitive.setUniformMap({
    u_texture: {
        type: 'image',
        uri: './path/to/texture.jpg'
    },
    u_color: {
        type: 'vec4',
        value: [1.0, 1.0, 1.0, 1.0] // 白色
    }
});

// 设置顶点着色器
customPrimitive.vertexShader = `
in vec3 position;
in vec3 normal;
in vec2 textureCoordinates;

// 注意：Cesium内置的uniform变量（如czm_modelViewProjection、czm_normal等）无需在shader中声明，
// Cesium会自动为我们声明这些变量，直接使用即可
out vec3 v_normal;
out vec2 v_textureCoordinates;

void main() {
    v_normal = czm_normal * normal;
    v_textureCoordinates = textureCoordinates;
    gl_Position = czm_modelViewProjection * vec4(position, 1.0);
}
`;

// 设置片元着色器
customPrimitive.fragmentShader = `
in vec3 v_normal;
in vec2 v_textureCoordinates;

uniform sampler2D u_texture;
uniform vec4 u_color;

void main() {
    vec3 normal = normalize(v_normal);
    
    // 使用Cesium的材质输入结构
    czm_materialInput materialInput;
    materialInput.normal = normal;
    materialInput.textureCoordinates = v_textureCoordinates;
    materialInput.st = v_textureCoordinates;
    
    // 计算材质
    vec4 materialColor = u_color;
    if (u_texture != null) {
        // 使用WebGL2规范的texture()函数，而不是texture2D()
        materialColor = texture(u_texture, v_textureCoordinates) * u_color;
    }
    
    // 使用Cesium内置函数czm_phong进行进行光照计算，只有镜面光能感受到光线方向变化，加载后效果会比较怪
    // out_FragColor = czm_phong(normalize(positionToEyeEC), material, czm_lightDirectionEC);
    // 自行计算漫反射，能看到光线方向变化
    float diffuse = max(dot(czm_lightDirectionEC, material.normal), 0.0);
    vec3 materialDiffuse = material.diffuse * 0.5;
    vec3 ambient = materialDiffuse;
    vec3 color = ambient + material.emission;
    color += materialDiffuse * diffuse * czm_lightColor;
    
    // 注意在片元着色器中不要声明 `out vec4 out_FragColor;`！因为Cesium已经在内部声明好了！
    out_FragColor = vec4(color, material.alpha);
}
`;

// 设置包围体
customPrimitive.boundingVolume = {
    type: 'LocalAxisedBoundingBox',
    min: [-0.5, -0.5, -0.5],
    max: [0.5, 0.5, 0.5]
};

// 设置渲染状态
customPrimitive.renderState = {
    depthTest: {
        enabled: true
    },
    cull: {
        enabled: true,
        face: Cesium.CullFace.BACK
    }
};

// 添加到场景
g_czmApp.scene.primitives.add(customPrimitive);
```

## 总结

CzmCustomPrimitive 是 CzmEarth3D 中用于创建自定义图元的强大工具，通过自定义着色器、顶点属性、uniform变量等，可以实现各种复杂的三维渲染效果。本指南详细介绍了 CzmCustomPrimitive 的使用方法，包括基本概念、创建步骤、着色器编程、顶点属性、uniform变量、包围体、渲染状态、索引数组等内容，并提供了完整的示例代码。

通过掌握 CzmCustomPrimitive 的使用方法，开发者可以充分发挥 WebGL 的渲染能力，创建出丰富多样的三维地球应用。希望本指南能够帮助您更好地理解和使用 CzmCustomPrimitive，为您的三维地球应用开发提供支持。