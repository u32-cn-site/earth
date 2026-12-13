var czmEarth3dPrepareJsSrc = document.currentScript.src || 'https://czm.u32.cn/czm_earth3d/last/dist-web/czm_earth3d_prepare.js'


async function prepareCzmEarth3D() {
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
    
    const loadCss = async (src) => {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = src
        document.head.appendChild(link)
        const result = await new Promise(resolve => {
            link.onload = () => resolve(true)
            link.onerror = () => resolve(false)
        })
        return result
    }
    
    let cesiumVersion = localStorage.getItem(`czm3d-force-cesium-version-${window.location.pathname}`)

    if (!cesiumVersion && !window.Cesium) {
        console.log(`当前页面未加载Cesium! 这里将从u32.cn获取最新Cesium版本号...`)
        console.log(`若您需要手动指定Cesium版本号，请在控制台执行以下语句，并刷新页面即可。`)
        console.log(`localStorage.setItem('czm3d-force-cesium-version-${window.location.pathname}', '1.130')`)

        try {
            const response = await fetch('https://czm.u32.cn/last-version.txt')
            const text = await response.text()
            cesiumVersion = text.trim().replace(`Cesium-`, '')
            console.log(`从u32.cn获取最新Cesium版本号为：${cesiumVersion}`)
        } catch (error) {
            console.error(`获取Cesium版本号失败！${error}`)
            console.error(`您必须手动加载Cesium！`)
            return false
        }
    }

    // Cesium未加载，或者已指定强制加载的Cesium的版本号时，那么加载Cesium
    if (cesiumVersion) {
        window.Cesium = undefined
        console.log(`加载Cesium(${cesiumVersion})...`)

        const cesium_js_url = `https://czm.u32.cn/${cesiumVersion}/Build/CesiumUnminified/Cesium.js`
        const result = await loadJs(cesium_js_url)
        if (!result) {
            console.error(`加载Cesium js ${cesium_js_url} 失败！`)
            return false
        }

        const cesium_css_url = `https://czm.u32.cn/${cesiumVersion}/Build/CesiumUnminified/Widgets/widgets.css`
        if (!(await loadCss(cesium_css_url))) {
            console.error(`加载Cesium css ${cesium_css_url} 失败！`)
            return false
        }
    }

    const coreJsPath = czmEarth3dPrepareJsSrc.replace('prepare.js', 'core.js')
    if (!(await loadJs(coreJsPath))) {
        console.error(`加载core.js ${coreJsPath} 失败！`)
        return false
    }

    // 发送自定义事件，通知外部Cesium已加载完成
    document.dispatchEvent(new CustomEvent('CzmEarth3dPrepared'))

    prepareCzmEarth3D.executed = true

    return true
}
