/**
 * czmEarth3dCallParentFunc - iframe调用父页面函数的通信库
 *
 * 该JavaScript库为iframe页面提供调用父页面（CzmEarth3D主应用）函数的能力。
 * 它是CzmIFrameOverlay.callChildFunc的对称实现，实现了iframe到父页面的双向通信。
 *
 * 主要功能：
 * - 允许iframe调用父页面注册的服务函数
 * - 支持同步和异步函数调用
 * - 支持函数参数的传递和返回值的获取
 * - 提供错误处理和Promise机制
 * - 支持函数字符串执行时的特殊this绑定
 *
 * 使用方法：
 * 1. 在iframe页面中引入此脚本
 * 2. 使用 czmEarth3dCallParentFunc(funcName, ...args) 调用父页面函数
 * 3. 父页面需要使用 CzmIFrameOverlay.registerFunc 注册对应的函数
 *
 * 与callChildFunc的关系：
 * - callChildFunc: 父页面调用iframe页面的函数
 * - czmEarth3dCallParentFunc: iframe页面调用父页面的函数
 * - 两者配合实现完整的双向通信机制
 *
 * @version 1.0.0
 * @author CzmEarth3D Team
 */

/**
 * 注册函数管理器类
 *
 * 用于管理iframe页面中注册的函数，这些函数可以被父页面通过callChildFunc调用。
 * 这是与父页面通信的反向机制管理器。
 */
class RegisteredFuncsManager {
    /**
     * 构造函数，初始化注册函数存储
     */
    constructor() {
        this._registeredFuncs = {}
    }

    /**
     * 注册函数到管理器中
     *
     * @param {string} funcStr - 函数名称标识符
     * @param {Function} func - 要注册的函数
     * @param {string} description - 函数描述信息
     * @description 将函数注册以便父页面可以通过callChildFunc调用
     *
     * @example
     * ```javascript
     * // 注册一个简单的计算函数
     * g_registeredFuncsManager.registerFunc('calculate', (a, b) => a + b, '加法计算');
     *
     * // 注册一个异步数据获取函数
     * g_registeredFuncsManager.registerFunc('fetchData', async (url) => {
     *   const response = await fetch(url);
     *   return await response.json();
     * }, '获取数据');
     * ```
     */
    registerFunc(funcStr, func, description) {
        if (this._registeredFuncs[funcStr]) {
            console.warn(`函数${funcStr}已注册，无法重复注册`)
            return
        }
        this._registeredFuncs[funcStr] = {
            func,
            description,
        }
    }

    /**
     * 注销已注册的函数
     *
     * @param {string} funcStr - 要注销的函数名称标识符
     * @description 从管理器中移除指定函数，释放内存
     *
     * @example
     * ```javascript
     * g_registeredFuncsManager.unregisterFunc('calculate');
     * ```
     */
    unregisterFunc(funcStr) {
        if (!this._registeredFuncs[funcStr]) {
            console.warn(`函数${funcStr}未注册，无法注销`)
            return
        }
        delete this._registeredFuncs[funcStr]
    }

    /**
     * 获取已注册的函数
     *
     * @param {string} funcStr - 函数名称标识符
     * @returns {Object|null} 注册的函数对象，包含func和description，未找到返回null
     * @description 检查函数是否已注册并返回函数信息
     *
     * @example
     * ```javascript
     * const funcInfo = g_registeredFuncsManager.getRegisteredFunc('calculate');
     * if (funcInfo) {
     *   console.log('函数描述:', funcInfo.description);
     *   const result = funcInfo.func(5, 3); // 8
     * }
     * ```
     */
    getRegisteredFunc(funcStr) {
        return this._registeredFuncs[funcStr] ?? null
    }

    /**
     * 打印所有已注册的函数列表
     *
     * @description 输出当前所有已注册函数的名称和描述到控制台，用于调试
     *
     * @example
     * ```javascript
     * // 调试时查看所有可用的函数
     * g_registeredFuncsManager.printAllRegisteredFuncs();
     * // 控制台输出：
     * // 所有注册的函数：
     * // ===========
     * // calculate
     * // 加法计算
     * // ===========
     * // fetchData
     * // 获取数据
     * ```
     */
    printAllRegisteredFuncs() {
        const registeredFuncs = Object.entries(this._registeredFuncs).map(e => {
            const [funcStr, { func, description }] = e
            return `\
===========
${funcStr}
${description}
`
        })
        console.log('所有注册的函数：', registeredFuncs.join('\n'))
    }
}

// 创建全局注册函数管理器实例
// iframe页面可以通过 window.g_registeredFuncsManager 访问此实例
window.g_registeredFuncsManager = window.g_registeredFuncsManager || new RegisteredFuncsManager()

/**
 * 监听来自父页面的消息
 *
 * 处理父页面通过callChildFunc发起的函数调用请求，支持三种调用形式：
 * 1. 调用已注册的函数
 * 2. 执行函数字符串代码
 * 3. 执行序列化的函数对象
 */
window.addEventListener('message', async e => {
    const targetWindow = parent

    if (!targetWindow) return
    if (e.source !== targetWindow) return
    const { data } = e
    if (!data || typeof data !== 'object') {
        console.warn('Received empty message from iframe')
        return
    }
    if (!data.type || data.type !== 'funcStr') return
    if (!data.funcStr || !data.funcId) {
        console.warn('Received empty funcId or funcStr from iframe')
        return
    }
    let func = null
    try {
        const registeredFunc = window.g_registeredFuncsManager.getRegisteredFunc(data.funcStr)
        if (registeredFunc) {
            func = registeredFunc.func
        } else {
            func = new Function(`\
const func = (${data.funcStr});
const result = func.call(this, ...arguments);
return result;
`           )
            // func = func.bind(iframeOverlay)
        }
    } catch (error) {
        console.error('Error creating func from funcStr:', error)
        targetWindow.postMessage({ type: 'funcStrResult', funcId: data.funcId, error: `函数解析错误！` }, '*')
        return
    }

    try {
        const { args = [] } = data
        let result = func(...args)
        if (result instanceof Promise) {
            result = await result
        }
        targetWindow.postMessage({ type: 'funcStrResult', funcId: data.funcId, result }, '*')
    } catch (error) {
        console.error('Error executing funcStr from iframe:', error)
        targetWindow.postMessage({ type: 'funcStrResult', funcId: data.funcId, error: `函数调用错误！` }, '*')
    }
})

/**
 * czmEarth3dCallParentFunc - 调用父页面函数的主要接口
 *
 * 这是iframe页面调用父页面（CzmEarth3D主应用）函数的核心接口。
 * 与父页面的callChildFunc形成完整的双向通信机制。
 *
 * @function czmEarth3dCallParentFunc
 * @global
 * @param {string|Function} funcStr - 函数参数，支持三种形式：
 * 1. 字符串：已注册的父页面函数名，如 'getUserInfo'
 * 2. 字符串：函数代码字符串，如 'function(a, b) { return a + b; }'
 * 3. 函数对象：直接传递函数，如 (a, b) => a + b
 * @param {...any} args - 传递给父页面函数的参数
 * @returns {Promise<any>} 返回Promise，解析为父页面函数的执行结果
 *
 * @description
 * 与callChildFunc的区别和特点：
 *
 * **相同点：**
 * - 都支持三种参数形式（已注册函数名、函数字符串、函数对象）
 * - 都返回Promise，支持异步操作
 * - 都通过postMessage机制实现跨iframe通信
 *
 * **不同点：**
 * - **方向相反**：czmEarth3dCallParentFunc是iframe→父页面，callChildFunc是父页面→iframe
 * - **this指向特殊**：当使用函数字符串形式时，this指向CzmIFrameOverlay对象实例（父页面的覆盖层对象）
 *
 * **函数参数形式详细说明：**
 *
 * 1. **已注册函数名字符串**：
 *    - 调用父页面通过 CzmIFrameOverlay.registerFunc 注册的函数
 *    - 函数在父页面中执行，可以访问父页面的全局对象和API
 *    - 函数的this指向由函数自身决定
 *
 * 2. **函数代码字符串**：
 *    - 直接在父页面中执行函数代码
 *    - **特殊特性**：函数的this指向CzmIFrameOverlay对象实例
 *    - 可以用来操作父页面的覆盖层属性和方法
 *    - 能访问父页面的全局对象和API
 *
 * 3. **函数对象**：
 *    - 直接传递JavaScript函数，会被序列化后在父页面执行
 *    - 函数的this指向由函数自身决定
 *    - 能访问父页面的全局对象和API
 *
 * @example
 * ```javascript
 *
 * // === 形式1：调用已注册的父页面函数 ===
 *
 * // 父页面注册：
 * // overlay.registerFunc('getUserInfo', async () => {
 * //   const response = await fetch('/api/user');
 * //   return await response.json();
 * // });
 *
 * // iframe中调用：
 * const userInfo = await czmEarth3dCallParentFunc('getUserInfo');
 * console.log('用户信息:', userInfo);
 *
 *
 * // === 形式2：使用函数字符串（this指向覆盖层对象）===
 *
 * // 操作父页面的覆盖层
 * await czmEarth3dCallParentFunc(`
 *   function(width, height) {
 *     const overlay = this; // this指向CzmIFrameOverlay对象
 *     overlay.setSize(width, height);
 *     overlay.setPosition({
 *       left: (window.innerWidth - width) / 2,
 *       top: (window.innerHeight - height) / 2
 *     });
 *     return { width, height, updated: true };
 *   }
 * `, 800, 600);
 *
 * // 获取并修改覆盖层样式
 * const styleInfo = await czmEarth3dCallParentFunc(`
 *   function() {
 *     const overlay = this;
 *     const currentStyle = overlay.rootDivStyle;
 *     overlay.rootDivStyle = {
 *       ...currentStyle,
 *       backgroundColor: 'rgba(0, 0, 0, 0.8)',
 *       border: '2px solid #ff0000'
 *     };
 *     return {
 *       oldStyle: currentStyle,
 *       newStyle: overlay.rootDivStyle
 *     };
 *   }
 * `);
 *
 * // 批量设置覆盖层属性
 * await czmEarth3dCallParentFunc(`
 *   function(config) {
 *     const overlay = this;
 *     Object.keys(config).forEach(key => {
 *       if (overlay.hasOwnProperty(key)) {
 *         overlay[key] = config[key];
 *       }
 *     });
 *     return { updated: true, keys: Object.keys(config) };
 *   }
 * `, {
 *   show: true,
 *   iFrameSrc: './new-content.html',
 *   zIndex: '2000'
 * });
 *
 *
 * // === 形式3：直接传递函数对象 ===
 *
 * // 简单的数学计算
 * const sum = await czmEarth3dCallParentFunc(
 *   (a, b) => a + b,
 *   10, 20
 * );
 *
 * // 获取父页面的信息
 * const parentInfo = await czmEarth3dCallParentFunc(function() {
 *   return {
 *     timestamp: Date.now(),
 *     userAgent: navigator.userAgent,
 *     // 可以访问父页面的全局对象
 *     hasCesium: typeof Cesium !== 'undefined'
 *   };
 * });
 *
 *
 * // === 错误处理和异步操作 ===
 *
 * try {
 *   const result = await czmEarth3dCallParentFunc('nonExistentFunction');
 * } catch (error) {
 *   console.error('调用失败:', error);
 * }
 *
 * // 异步函数调用
 * const asyncResult = await czmEarth3dCallParentFunc(`
 *   async function(url) {
 *     const response = await fetch(url);
 *     return await response.json();
 *   }
 * `, '/api/data');
 * ```
 */
window.czmEarth3dCallParentFunc = (() => {
    const targetWindow = parent
    let funcId = 0
    return (funcStr, ...args) => {
        ++funcId;

        // 参数类型处理和验证
        if (typeof funcStr === 'function') {
            funcStr = funcStr.toString()
        }
        if (typeof funcStr !== 'string') {
            throw new Error('funcStr must be a function or a string')
        }

        // 发送消息到父页面
        targetWindow.postMessage({ type: 'funcStr', funcId, funcStr, args }, '*')

        // 返回Promise等待父页面的响应
        return new Promise((resolve, reject) => {
            const f = (event) => {
                const { source } = event
                if (source !== targetWindow) return

                const { data } = event
                if (!data || typeof data !== 'object') {
                    return
                }
                const { type = '', funcId: receivedFuncId, result, error } = data
                if (type !== 'funcStrResult' || receivedFuncId !== funcId) return
                window.removeEventListener('message', f)
                if (error) {
                    reject(new Error(error))
                } else {
                    resolve(result)
                }
            }
            window.addEventListener('message', f)
        })
    }
})();

/**
 * 监听DOM元素尺寸变化并通知父页面
 *
 * @param {HTMLElement} div - 要监听的DOM元素，默认为document.body
 * @returns {Function} 返回一个函数，调用后停止监听
 * @description 当指定元素的尺寸发生变化时，自动调用父页面的resizeIFrame函数
 *
 * @example
 * ```javascript
 * // 监听body的尺寸变化
 * const stopWatching = watchBodyResize();
 *
 * // 监听特定元素
 * const container = document.getElementById('container');
 * const stopWatchingContainer = watchBodyResize(container);
 *
 * // 停止监听
 * stopWatching();
 * stopWatchingContainer();
 * ```
 */
function watchBodyResize(div) {
    const box = div ?? document.body
    console.log(`正在监听${box}的窗口尺寸变化！`)
    console.log(box)

    const observer = new ResizeObserver((entries) => {
        const [entry] = entries;
        const { width, height } = entry.contentRect
        // 尺寸变化时通知父页面，调用父页面注册的resizeIFrame函数
        window.czmEarth3dCallParentFunc('resizeIFrame', width, height)
    });

    // 开始监听元素尺寸变化
    observer.observe(box);

    // 返回停止监听的函数
    return () => observer.disconnect()
}

// 注册一个测试函数，供父页面调用测试
// 父页面可以通过 overlay.callChildFunc('testFunc', 5, 3) 调用，返回8
g_registeredFuncsManager.registerFunc('testFunc', (a, b) => a + b, '测试函数')
