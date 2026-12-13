/**
 * 简单的Markdown解析器
 * 将Markdown文本转换为HTML
 */
class MarkdownParser {
    constructor() {
        this.toc = [];
    }

    /**
     * 解析Markdown文本
     * @param {string} markdown - Markdown文本
     * @returns {string} HTML文本
     */
    parse(markdown) {
        this.toc = [];
        let html = markdown;
        
        // 代码块
        html = this.parseCodeBlocks(html);
        
        // 标题（带目录生成）
        html = this.parseHeaders(html);
        
        // 粗体和斜体
        html = this.parseEmphasis(html);
        
        // 链接
        html = this.parseLinks(html);
        
        // 图片
        html = this.parseImages(html);
        
        // 列表
        html = this.parseLists(html);
        
        // 引用
        html = this.parseBlockquotes(html);
        
        // 表格
        html = this.parseTables(html);
        
        // 段落
        html = this.parseParagraphs(html);
        
        // 行内代码
        html = this.parseInlineCode(html);
        
        return html;
    }

    /**
     * 解析代码块
     */
    parseCodeBlocks(text) {
        // 先处理 mermaid 代码块
        text = text.replace(/```mermaid(\r?\n)([\s\S]*?)(\r?\n)```/g, (match, newline1, code, newline2) => {
            // 确保代码块内容保持原始格式，包括换行符
            return `<pre class="mermaid">${this.escapeHtml(code)}</pre>`;
        });
        
        // 处理其他代码块
        return text.replace(/```(\w*)(\r?\n)([\s\S]*?)(\r?\n)```/g, (match, lang, newline1, code, newline2) => {
            if (lang === 'mermaid') {
                // mermaid 已经处理过了
                return match;
            }
                return `<pre><code class="language-${lang}">${this.escapeHtml(code)}</code></pre>`;
        });
    }

    /**
     * 解析标题
     */
    parseHeaders(text) {
        return text.replace(/^### (.*$)/gim, (match, content) => {
            const id = this.generateId(content);
            this.toc.push({ level: 3, text: content, id });
            return `<h3 id="${id}">${content}</h3>`;
        }).replace(/^## (.*$)/gim, (match, content) => {
            const id = this.generateId(content);
            this.toc.push({ level: 2, text: content, id });
            return `<h2 id="${id}">${content}</h2>`;
        }).replace(/^# (.*$)/gim, (match, content) => {
            const id = this.generateId(content);
            this.toc.push({ level: 1, text: content, id });
            return `<h1 id="${id}">${content}</h1>`;
        });
    }

    /**
     * 解析粗体和斜体
     */
    parseEmphasis(text) {
        return text.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
                   .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                   .replace(/\*(.*?)\*/g, '<em>$1</em>');
    }

    /**
     * 解析链接
     */
    parseLinks(text) {
        return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    }

    /**
     * 解析图片
     */
    parseImages(text) {
        return text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
    }

    /**
     * 解析列表
     */
    parseLists(text) {
        // 无序列表
        text = text.replace(/^\* (.*$)/gim, '<li>$1</li>');
        text = text.replace(/^- (.*$)/gim, '<li>$1</li>');
        
        // 有序列表
        text = text.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
        
        // 包装列表项
        text = text.replace(/(<li>.*<\/li>)(?![\s\S]*<\/ul>)/g, '<ul>$1</ul>');
        text = text.replace(/(<li>.*<\/li>)(?![\s\S]*<\/ol>)/g, '<ol>$1</ol>');
        
        return text;
    }

    /**
     * 解析引用
     */
    parseBlockquotes(text) {
        return text.replace(/^> (.*$)/gim, '<blockquote><p>$1</p></blockquote>');
    }

    /**
     * 解析表格
     */
    parseTables(text) {
        const lines = text.split('\n');
        let result = '';
        let inTable = false;
        let tableContent = '';

        for (let line of lines) {
            if (line.includes('|') && !line.includes('---')) {
                if (!inTable) {
                    inTable = true;
                    tableContent = '<table>';
                }
                const cells = line.split('|').filter(cell => cell.trim() !== '');
                tableContent += '<tr>';
                cells.forEach(cell => {
                    tableContent += `<td>${cell.trim()}</td>`;
                });
                tableContent += '</tr>';
            } else {
                if (inTable) {
                    tableContent += '</table>';
                    result += tableContent + '\n';
                    inTable = false;
                }
                result += line + '\n';
            }
        }

        if (inTable) {
            tableContent += '</table>';
            result += tableContent;
        }

        return result;
    }

    /**
     * 解析段落
     */
    parseParagraphs(text) {
        const lines = text.split('\n');
        let result = '';
        let paragraph = '';
        let inPreBlock = false;

        for (let line of lines) {
            // 检查是否进入或离开 pre 块
            if (line.trim().startsWith('<pre') && !inPreBlock) {
                inPreBlock = true;
                // 如果有累积的段落，先输出
                if (paragraph) {
                    result += `<p>${paragraph}</p>\n`;
                    paragraph = '';
                }
                result += line + '\n';
                continue;
            }
            
            if (line.trim() === '</pre>' && inPreBlock) {
                inPreBlock = false;
                result += line + '\n';
                continue;
            }
            
            // 如果在 pre 块内，直接添加行
            if (inPreBlock) {
                result += line + '\n';
                continue;
            }

            line = line.trim();
            if (line === '') {
                if (paragraph) {
                    result += `<p>${paragraph}</p>\n`;
                    paragraph = '';
                }
            } else if (!line.match(/^<[^>]+>/) && !line.match(/^#{1,6}\s/) && !line.match(/^\*\s/) && !line.match(/^-\s/) && !line.match(/^\d+\.\s/) && !line.match(/^>\s/)) {
                paragraph += (paragraph ? ' ' : '') + line;
            } else {
                if (paragraph) {
                    result += `<p>${paragraph}</p>\n`;
                    paragraph = '';
                }
                result += line + '\n';
            }
        }

        if (paragraph) {
            result += `<p>${paragraph}</p>`;
        }

        return result;
    }

    /**
     * 解析行内代码
     */
    parseInlineCode(text) {
        return text.replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    /**
     * 生成ID
     */
    generateId(text) {
        return text.toLowerCase()
                   .replace(/[^\w\s-]/g, '')
                   .replace(/\s+/g, '-')
                   .trim();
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