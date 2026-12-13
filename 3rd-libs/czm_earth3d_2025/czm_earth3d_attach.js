var czmEarth3dAttachJsSrc = document.currentScript.src || 'https://czm.u32.cn/czm_earth3d/last/dist-web/czm_earth3d_attach.js'

async function attachCzmEarth3DImpl(viewer) {
    if (window.GeoVis) {
        window.Cesium = window.GeoVis;
        if (!viewer && !!window.earth) {
            viewer = window.earth;
        }
    }

    if (!window.Cesium) {
        console.log(`当前页面没有Cesium! 自动忽略!`)

        if (document.querySelectorAll('iframe').length) {
            console.log(`当前页面有iframe，检查一下您的Cesium窗口是否在iframe中，如果是要在iframe下的控制台操作！`)
        }

        return false
    }

    if (window.czm_earth3d_2025) {
        console.log(`CzmEarth3D已加载！无需使用附着模式！`)
        return true
    }

    const loadJs = async (src) => {
        const script = document.createElement('script')
        script.src = src
        document.head.appendChild(script)
        const result = await new Promise(resolve => {
            script.onload = () => resolve(true)
            script.onerror = () => resolve(false)
        })
        return result
    }

    console.log(`加载CzmEarth3D...`)
    const coreJsPath = czmEarth3dAttachJsSrc.replace('attach.js', 'core.js')
    if (!(await loadJs(coreJsPath))) {
        console.error(`加载core.js ${coreJsPath} 失败！`)
        return false
    }
    console.log(`CzmEarth3D加载完成！`)

    try {
        console.log(`创建CzmEarth3D实例...`)
        const { CzmEarth3DApp } = czm_earth3d_2025.czm_earth3d_core
        const app = await CzmEarth3DApp.create({ czmViewer: viewer });
        if (!app) {
            console.error(`创建CzmEarth3D实例失败！`)
            return false
        }
        // app.console.show = true
        console.log(`CzmEarth3D实例创建完成！`)
        return true
    } catch (error) {
        console.error(`创建CzmEarth3D实例失败！${error}`)
        return false
    }
}

function attachCzmEarth3D(viewer) {
    if (attachCzmEarth3D.vtxf_promise) return attachCzmEarth3D.vtxf_promise
    attachCzmEarth3D.vtxf_promise = attachCzmEarth3DImpl(viewer)
    attachCzmEarth3D.vtxf_promise.then(result => {
        if (result) return
        attachCzmEarth3D.vtxf_promise = null
    })
    return attachCzmEarth3D.vtxf_promise
}

// attachCzmEarth3D(viewer || window.viewer)
attachCzmEarth3D()

///////////////////////////////////////////////////////
// 讲一下代码拷贝到控制台执行即可完成Cesium助手的绑定！

// const loadJs = async (src) => {
//     const script = document.createElement('script')
//     script.src = src
//     document.head.appendChild(script)
//     const result = await new Promise(resolve => {
//         script.onload = () => resolve(true)
//         script.onerror = () => resolve(false)
//     })
//     return result
// }
// loadJs('https://czm.u32.cn/czm_earth3d/last/dist-web/czm_earth3d_attach.js')
// loadJs('http://localhost:19527/proxy/http://localhost:24130/czm_earth3d_attach.js')