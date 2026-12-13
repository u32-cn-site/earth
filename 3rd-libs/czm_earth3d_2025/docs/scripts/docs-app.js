/**
 * CzmEarth3D 文档中心应用
 */
class DocsApp {
    constructor() {
        this.parser = new MarkedParser();
        this.currentDoc = null;
        this.init();
    }
    /**
     * 更新活动章节
     */
    updateActiveSection() {
        const headings = document.querySelectorAll('.markdown-content h1, .markdown-content h2, .markdown-content h3');
        const tocLinks = document.querySelectorAll('#toc-list a');
        const mainContent = document.querySelector('.main-content');
        
        let currentSection = null;
        const scrollTop = mainContent.scrollTop;
        const offset = 100; // 偏移量，提前高亮
        
        // 找到当前可见的章节
        for (let i = headings.length - 1; i >= 0; i--) {
            const heading = headings[i];
            const headingTop = heading.offsetTop - offset;
            
            if (scrollTop >= headingTop) {
                currentSection = heading.id;
                break;
            }
        }
        
        // 更新目录高亮
        tocLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    /**
     * 初始化应用
     */
    init() {
        this.bindEvents();
        this.loadFirstDoc();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 文档链接点击事件
        document.querySelectorAll('.doc-list a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const docName = e.target.dataset.doc;
                this.loadDocument(docName);
                this.updateActiveLink(e.target);
            });
        });

        // 目录切换按钮
        document.getElementById('toggle-toc').addEventListener('click', () => {
            this.toggleTableOfContents();
        });

        // 目录链接点击事件（事件委托）
        document.getElementById('toc-list').addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                e.preventDefault();
                const targetId = e.target.getAttribute('href').substring(1);
                this.scrollToElement(targetId);
            }
        });

        // 滚动事件监听，用于高亮当前章节
        document.querySelector('.main-content').addEventListener('scroll', () => {
            this.updateActiveSection();
        });
    }

    /**
     * 加载第一个文档
     */
    loadFirstDoc() {
        const firstLink = document.querySelector('.doc-list a');
        if (firstLink) {
            firstLink.click();
        }
    }

    /**
     * 加载文档
     * @param {string} docName - 文档名称
     */
    async loadDocument(docName) {
        try {
            this.showLoading();
            
            // 获取文档内容
            const response = await fetch(docName);
            if (!response.ok) {
                throw new Error(`无法加载文档: ${response.statusText}`);
            }
            
            const markdown = await response.text();
            
            // 解析markdown为HTML
            const html = this.parser.parse(markdown);
            
            // 更新内容
            this.updateContent(html, docName);
            
            // 更新标题
            this.updateTitle(docName);
            
            // 生成目录
            this.generateTableOfContents();
            
            this.currentDoc = docName;
            
        } catch (error) {
            this.showError(error.message);
        }
    }

    /**
     * 显示加载状态
     */
    showLoading() {
        document.getElementById('doc-content').innerHTML = '<div class="loading">正在加载文档</div>';
    }

    /**
     * 显示错误信息
     * @param {string} message - 错误信息
     */
    showError(message) {
        document.getElementById('doc-content').innerHTML = `
            <div class="error-message">
                <h3>加载失败</h3>
                <p>${message}</p>
            </div>
        `;
    }

    /**
     * 更新内容
     * @param {string} html - HTML内容
     * @param {string} docName - 文档名称
     */
    updateContent(html, docName) {
        const contentDiv = document.getElementById('doc-content');
        contentDiv.innerHTML = html;
        
        // 处理图片路径
        this.processImages(contentDiv, docName);
        
        // 渲染Mermaid图表
        this.renderMermaidDiagrams(contentDiv);
    }

    /**
     * 更新标题
     * @param {string} docName - 文档名称
     */
    updateTitle(docName) {
        const title = docName.replace('.md', '');
        document.getElementById('doc-title').textContent = title;
    }

    /**
     * 更新活动链接
     * @param {HTMLElement} activeLink - 活动链接元素
     */
    updateActiveLink(activeLink) {
        document.querySelectorAll('.doc-list a').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }

    /**
     * 生成目录
     */
    generateTableOfContents() {
        const toc = this.parser.getTableOfContents();
        const tocList = document.getElementById('toc-list');
        
        tocList.innerHTML = '';
        
        toc.forEach(item => {
            const li = document.createElement('li');
            const link = document.createElement('a');
            link.href = `#${item.id}`;
            link.textContent = item.text;
            link.style.marginLeft = `${(item.level - 1) * 20}px`;
            link.style.fontSize = `${1.1 - (item.level - 1) * 0.1}rem`;
            
            li.appendChild(link);
            tocList.appendChild(li);
        });
    }

    /**
     * 切换目录显示
     */
    toggleTableOfContents() {
        const toc = document.getElementById('table-of-contents');
        const button = document.getElementById('toggle-toc');
        
        if (toc.style.display === 'none') {
            toc.style.display = 'block';
            button.textContent = '隐藏目录';
        } else {
            toc.style.display = 'none';
            button.textContent = '显示目录';
        }
    }

    /**
     * 滚动到指定元素
     * @param {string} elementId - 元素ID
     */
    scrollToElement(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    /**
     * 代码高亮
     * @param {HTMLElement} container - 容器元素
     */
    highlightCode(container) {
        const codeBlocks = container.querySelectorAll('pre code');
        codeBlocks.forEach(block => {
            // html处理不好，会变成乱码！
            if (block.className === 'language-html') return

            const code = block.textContent;
            const highlighted = this.simpleHighlight(code);
            block.innerHTML = highlighted;
        });
    }

    /**
     * 简单的语法高亮
     * @param {string} code - 代码文本
     * @returns {string} 高亮后的HTML
     */
    simpleHighlight(code) {
        // 关键字
        const keywords = ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return', 'class', 'extends', 'import', 'export', 'from'];
        
        // 字符串
        code = code.replace(/(['"`])([^'"`]*?)\1/g, '<span style="color: #28a745;">$1$2$1</span>');
        
        // 注释
        code = code.replace(/\/\/.*$/gm, '<span style="color: #6c757d;">$&</span>');
        code = code.replace(/\/\*[\s\S]*?\*\//g, '<span style="color: #6c757d;">$&</span>');
        
        // 关键字
        keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'g');
            code = code.replace(regex, `<span style="color: #007bff; font-weight: bold;">${keyword}</span>`);
        });
        
        // 数字
        code = code.replace(/\b\d+\b/g, '<span style="color: #fd7e14;">$&</span>');
        
        return code;
    }

    /**
     * 处理图片路径
     * @param {HTMLElement} container - 容器元素
     * @param {string} docName - 文档名称
     */
    processImages(container, docName) {
        const images = container.querySelectorAll('img');
        images.forEach(img => {
            const src = img.getAttribute('src');
            if (src && !src.startsWith('http') && !src.startsWith('/')) {
                // 相对路径处理
                const docDir = docName.substring(0, docName.lastIndexOf('/'));
                img.src = `${docDir}/${src}`;
            }
        });
    }

    /**
     * 渲染Mermaid图表
     * @param {HTMLElement} container - 容器元素
     */
    renderMermaidDiagrams(container) {
        // 确保 mermaid 已经加载
        if (typeof mermaid !== 'undefined') {
            // 配置Mermaid全局选项解决标签重叠问题
            mermaid.initialize({
                startOnLoad: false,
                theme: 'default',
                // 设置默认的图表方向为垂直布局
                flowchart: {
                    // 使用垂直布局作为默认布局，避免水平方向的标签重叠
                    defaultDirection: 'TD',
                    // 增加节点之间的间距
                    nodeSpacing: 60,
                    // 增加不同层级之间的间距
                    rankSpacing: 80,
                    // 增加图表的内边距
                    padding: 10
                }
            });
            
            // 查找所有 mermaid 图表容器
            const mermaidElements = container.querySelectorAll('pre.mermaid');
            
            // 为每个Mermaid元素生成唯一ID并创建div容器
            mermaidElements.forEach((element, index) => {
                // 获取Mermaid代码
                const code = element.textContent.trim();
                
                // 创建div元素来替换pre元素
                const divElement = document.createElement('div');
                divElement.className = 'mermaid';
                divElement.textContent = code;
                
                // 替换pre元素
                element.parentNode.replaceChild(divElement, element);
            });
            
            try {
                // 渲染所有Mermaid图表
                mermaid.init(undefined, container.querySelectorAll('.mermaid'));
            } catch (error) {
                console.error('渲染Mermaid图表失败:', error);
            }
        }
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new DocsApp();
});