# Cesium使用技巧

#### 谷歌地形加载

```JavaScript
async function main() {
    try {
        const geeMetadata = await Cesium.GoogleEarthEnterpriseMetadata.fromUrl("http://117.176.220.75:9877/");
        const geeTerrain = Cesium.GoogleEarthEnterpriseTerrainProvider.fromMetadata(geeMetadata);
        viewer.terrainProvider = geeTerrain;
        return "✅ 地形加载成功！";
    } catch (error) {
        return "❌ 加载失败: " + error.message;
    }
}
```

