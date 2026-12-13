# 杂记

## 编辑操作
编辑操作，不改变原始坐标点的基础上修改。
注意点，部分对象是没有multiPointsCreator的！
```javascript
czmObj.pointsCreator.create('main', undefined, czmObj.lbhs.slice(0, czmObj.multiPointsCreator.maxPointsNum - 1))
```

## 图元对象预设的使用示例
```javascript
// 创建图元对象
var grid = g_czmApps[0].createObjFromClass(czm_earth3d_2025.czm_earth3d_core.CzmImagery)
// 设置图元对象的预设配置
grid.setPreset(grid.presets.mercator_grid)
```
