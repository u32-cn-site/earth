//加载海水特效全球
function createWaterEffect(high = 1) {
    const CzmEarth3DAssetsDir = g_czmApps[0].dynamicStrManager.getStrFromEnv('${CzmEarth3DAssets}')
    const viewer = g_czmApps[0].viewer
    //球体颜色
    viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#696969')
    // viewer.scene.globe.enableLighting = true
    viewer.scene.globe.fillHighlightColor = Cesium.Color.fromCssColorString('#172E1B')
    viewer.scene.globe.cullEnabled = true
    //全球动态水面
    const worldRectangle = viewer.scene.primitives.add(new Cesium.Primitive({
        geometryInstances: new Cesium.GeometryInstance({
            geometry: new Cesium.RectangleGeometry({
                rectangle: Cesium.Rectangle.fromDegrees(-180.0, -90.0, 180.0, 90.0),
                vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT,
                height: 0,
                extrudedHeight: 10
            })
        }),
        //水材质
        appearance: new Cesium.EllipsoidSurfaceAppearance({
            material: new Cesium.Material({
                fabric: {
                    type: 'Water',
                    uniforms: {
                        normalMap: `${CzmEarth3DAssetsDir}/images/misc/water-effects/waterNormals.jpg`,
                        specularMap: `${CzmEarth3DAssetsDir}/images/misc/water-effects/earthspec.png`,
                        blendColor: Cesium.Color.fromCssColorString('#696969'),
                        frequency: 100000.0,
                        animationSpeed: 0.01,
                        amplitude: 50.0
                    }
                }
            }),
            aboveGround: true
        }),
        show: true
    }))

    return worldRectangle
}

createWaterEffect()