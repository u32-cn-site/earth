/**
 * 基于marked.js的Markdown解析器
 * 将Markdown文本转换为HTML
 */
class MarkedParser {
    constructor() {
        this.toc = [];
        this.markedInstance = null;
        this.initMarked();
    }

    /**
     * 初始化marked配置
     */
    initMarked() {
        // 检查marked是否已加载
        if (typeof marked === 'undefined') {
            console.error('marked.js 未加载');
            return;
        }

        try {
            // 创建新的Marked实例
            this.markedInstance = new marked.Marked({
                breaks: true,
                gfm: true
            });
            
            console.log('Marked实例创建成功');
        } catch (e) {
            console.error('初始化marked失败:', e);
        }
    }

    /**
     * 解析Markdown文本
     * @param {string} markdown - Markdown文本
     * @returns {string} HTML文本
     */
    parse(markdown) {
        this.toc = [];
        
        // 检查marked实例是否存在
        if (!this.markedInstance) {
            console.error('Marked实例未初始化');
            return '';
        }
        
        // 先提取并保存所有的mermaid代码块
        const mermaidBlocks = [];
        let processedMarkdown = markdown.replace(/```mermaid([\s\S]*?)```/g, (match, code) => {
            const index = mermaidBlocks.length;
            mermaidBlocks.push(code.trim());
            return `<!--MERMAID_BLOCK_${index}-->`;
        });
        
        // 使用marked实例解析markdown
        let html = this.markedInstance.parse(processedMarkdown);
        
        // 处理标题，添加ID并生成目录
        html = html.replace(/<h(\d)>(.*?)<\/h\1>/g, (match, level, text) => {
            const id = this.generateId(text);
            this.toc.push({ level: parseInt(level), text, id });
            return `<h${level} id="${id}">${text}</h${level}>`;
        });
        
        // 恢复mermaid代码块
        mermaidBlocks.forEach((code, index) => {
            const escapedCode = this.escapeHtml(code);
            const mermaidHtml = `<pre class="mermaid">${escapedCode}</pre>`;
            html = html.replace(`<!--MERMAID_BLOCK_${index}-->`, mermaidHtml);
            
            // 修复可能被包裹在段落标签中的mermaid代码
            html = html.replace(`<p>${mermaidHtml}</p>`, mermaidHtml);
        });
        
        return html;
    }

    /**
     * 生成ID
     */
    generateId(text) {
        if (typeof text !== 'string') {
            return '';
        }
        return text.toLowerCase()
                   .replace(/[^\w\s-]/g, '')
                   .replace(/\s+/g, '-')
                   .trim() || 'generated-id';
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    /**
     * 获取目录
     */
    getTableOfContents() {
        return this.toc;
    }
}