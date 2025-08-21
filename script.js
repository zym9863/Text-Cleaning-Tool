// 现代化文本清理工具 - 增强版本
class TextCleaner {
    constructor() {
        // 历史记录数组
        this.history = [];
        this.currentHistoryIndex = -1;
        
        // 主题设置
        this.isDarkTheme = localStorage.getItem('textCleaner_theme') === 'dark';
        
        this.init();
    }

    /**
     * 初始化应用程序
     */
    init() {
        // 获取DOM元素
        this.inputText = document.getElementById('inputText');
        this.outputText = document.getElementById('outputText');
        this.inputStats = document.getElementById('inputStats');
        this.outputStats = document.getElementById('outputStats');

        // 设置初始主题
        this.applyTheme();
        
        // 绑定事件
        this.bindEvents();
        
        // 初始化统计信息
        this.updateTextStats();
        
        // 添加动画延迟
        this.addAnimationDelays();
    }

    /**
     * 添加控制组的动画延迟
     */
    addAnimationDelays() {
        const controlGroups = document.querySelectorAll('.control-group');
        controlGroups.forEach((group, index) => {
            group.style.setProperty('--animation-order', index);
        });
    }

    /**
     * 绑定所有事件监听器
     */
    bindEvents() {
        // 主要控制按钮
        document.getElementById('cleanText').addEventListener('click', () => this.cleanText());
        document.getElementById('resetAll').addEventListener('click', () => this.resetAll());

        // 输入控制按钮
        document.getElementById('clearInput').addEventListener('click', () => this.clearInput());
        document.getElementById('loadSample').addEventListener('click', () => this.loadSample());

        // 输出控制按钮
        document.getElementById('copyOutput').addEventListener('click', () => this.copyOutput());
        document.getElementById('clearOutput').addEventListener('click', () => this.clearOutput());
        document.getElementById('undoClean').addEventListener('click', () => this.undoClean());

        // 自定义正则按钮
        document.getElementById('applyCustomRegex').addEventListener('click', () => this.applyCustomRegex());

        // 主题切换按钮
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // 文本统计更新
        this.inputText.addEventListener('input', () => this.updateTextStats());
        this.inputText.addEventListener('paste', () => {
            setTimeout(() => this.updateTextStats(), 10);
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    /**
     * 处理键盘快捷键
     */
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    this.cleanText();
                    break;
                case 'r':
                    e.preventDefault();
                    this.resetAll();
                    break;
                case 'z':
                    if (!e.shiftKey) {
                        e.preventDefault();
                        this.undoClean();
                    }
                    break;
            }
        }
    }

    /**
     * 主要的文本清理功能
     */
    async cleanText() {
        const cleanButton = document.getElementById('cleanText');
        let text = this.inputText.value;

        if (!text.trim()) {
            this.showNotification('请输入需要清理的文本！', 'error');
            return;
        }

        // 显示加载状态
        cleanButton.classList.add('loading');
        cleanButton.disabled = true;

        try {
            // 保存到历史记录
            this.saveToHistory(text);

            // 模拟处理时间（用于显示加载动画）
            await new Promise(resolve => setTimeout(resolve, 300));

            // 应用各种清理功能
            text = this.applyBasicCleaning(text);
            text = this.applyCaseConversion(text);
            text = this.applyAdvancedCleaning(text);
            text = this.applyCustomRegexCleaning(text);

            this.outputText.value = text;
            this.updateTextStats();
            
            // 启用撤销按钮
            document.getElementById('undoClean').disabled = false;
            
            this.showNotification('文本清理完成！', 'success');
        } catch (error) {
            this.showNotification('清理过程中出现错误：' + error.message, 'error');
        } finally {
            // 隐藏加载状态
            cleanButton.classList.remove('loading');
            cleanButton.disabled = false;
        }
    }

    /**
     * 保存到历史记录
     */
    saveToHistory(text) {
        // 移除当前位置之后的历史记录
        this.history = this.history.slice(0, this.currentHistoryIndex + 1);
        
        // 添加新的历史记录
        this.history.push({
            input: text,
            output: this.outputText.value,
            timestamp: Date.now()
        });
        
        this.currentHistoryIndex = this.history.length - 1;
        
        // 限制历史记录数量
        if (this.history.length > 50) {
            this.history.shift();
            this.currentHistoryIndex--;
        }
    }

    /**
     * 撤销上次清理
     */
    undoClean() {
        if (this.history.length === 0) {
            this.showNotification('没有可撤销的操作！', 'error');
            return;
        }

        const lastRecord = this.history[this.history.length - 1];
        this.inputText.value = lastRecord.input;
        this.outputText.value = lastRecord.output;
        this.updateTextStats();
        
        this.showNotification('已撤销上次操作！', 'success');
    }

    /**
     * 基础清理功能
     */
    applyBasicCleaning(text) {
        let cleanedText = text;

        // 去除多余空格
        if (document.getElementById('removeExtraSpaces').checked) {
            cleanedText = cleanedText.replace(/[ \t]+/g, ' ');
        }

        // 删除空行
        if (document.getElementById('removeEmptyLines').checked) {
            cleanedText = cleanedText.replace(/^\s*$[\r\n]*$/gm, '');
        }

        // 删除重复行
        if (document.getElementById('removeDuplicateLines').checked) {
            const lines = cleanedText.split('\n');
            const uniqueLines = [...new Set(lines.map(line => line.trim()))];
            cleanedText = uniqueLines.filter(line => line).join('\n');
        }

        // 修剪每行空白
        if (document.getElementById('trimLines').checked) {
            cleanedText = cleanedText.split('\n')
                .map(line => line.trim())
                .join('\n');
        }

        return cleanedText;
    }

    /**
     * 字符转换功能
     */
    applyCaseConversion(text) {
        const caseOption = document.querySelector('input[name="caseConversion"]:checked')?.value;

        switch (caseOption) {
            case 'lowercase':
                return text.toLowerCase();
            case 'uppercase':
                return text.toUpperCase();
            case 'titlecase':
                return text.replace(/\b\w/g, l => l.toUpperCase());
            default:
                return text;
        }
    }

    /**
     * 高级清理功能
     */
    applyAdvancedCleaning(text) {
        let cleanedText = text;

        // 去除HTML标签
        if (document.getElementById('removeHtmlTags').checked) {
            cleanedText = cleanedText.replace(/<[^>]*>/g, '');
        }

        // 删除URL链接
        if (document.getElementById('removeUrls').checked) {
            cleanedText = cleanedText.replace(/https?:\/\/[^\s]+/g, '');
        }

        // 删除邮箱地址
        if (document.getElementById('removeEmails').checked) {
            cleanedText = cleanedText.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '');
        }

        // 去除标点符号
        if (document.getElementById('removePunctuation').checked) {
            cleanedText = cleanedText.replace(/[，。、！？；：""''（）【】《》〈〉〔〕「」『』〖〗【】《》——……,.!?;:""''()<>[\]{}]/g, '');
        }

        // 删除数字
        if (document.getElementById('removeNumbers').checked) {
            cleanedText = cleanedText.replace(/\d+/g, '');
        }

        return cleanedText;
    }

    /**
     * 自定义正则表达式清理
     */
    applyCustomRegexCleaning(text) {
        const customRegexInput = document.getElementById('customRegex');
        const regexPattern = customRegexInput.value.trim();

        if (!regexPattern) {
            return text;
        }

        try {
            const regex = new RegExp(regexPattern, 'g');
            return text.replace(regex, '');
        } catch (error) {
            this.showNotification('正则表达式格式错误：' + error.message, 'error');
            return text;
        }
    }

    /**
     * 应用自定义正则表达式
     */
    applyCustomRegex() {
        const text = this.inputText.value;
        if (!text.trim()) {
            this.showNotification('请先输入文本！', 'error');
            return;
        }

        const cleanedText = this.applyCustomRegexCleaning(text);
        this.outputText.value = cleanedText;
        this.updateTextStats();
        this.showNotification('正则表达式应用成功！', 'success');
    }

    /**
     * 更新文本统计信息
     */
    updateTextStats() {
        // 更新输入统计
        const inputText = this.inputText.value;
        const inputCharCount = inputText.length;
        const inputLineCount = inputText ? inputText.split('\n').length : 0;
        this.inputStats.textContent = `字符: ${inputCharCount} | 行数: ${inputLineCount}`;

        // 更新输出统计
        const outputText = this.outputText.value;
        const outputCharCount = outputText.length;
        const outputLineCount = outputText ? outputText.split('\n').length : 0;
        this.outputStats.textContent = `字符: ${outputCharCount} | 行数: ${outputLineCount}`;
    }

    /**
     * 主题切换功能
     */
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        localStorage.setItem('textCleaner_theme', this.isDarkTheme ? 'dark' : 'light');
        this.applyTheme();
        
        const themeText = this.isDarkTheme ? '深色' : '浅色';
        this.showNotification(`已切换到${themeText}主题！`, 'success');
    }

    /**
     * 应用主题设置
     */
    applyTheme() {
        const body = document.body;
        const themeIcon = document.querySelector('.theme-icon');
        
        if (this.isDarkTheme) {
            body.setAttribute('data-theme', 'dark');
            themeIcon.textContent = '☀️';
        } else {
            body.removeAttribute('data-theme');
            themeIcon.textContent = '🌙';
        }
    }

    /**
     * 工具方法 - 清空输入
     */
    clearInput() {
        this.inputText.value = '';
        this.inputText.focus();
        this.updateTextStats();
        this.showNotification('输入已清空！', 'success');
    }

    /**
     * 工具方法 - 清空输出
     */
    clearOutput() {
        this.outputText.value = '';
        this.updateTextStats();
        this.showNotification('输出已清空！', 'success');
    }

    /**
     * 复制输出文本
     */
    async copyOutput() {
        const text = this.outputText.value;
        if (!text.trim()) {
            this.showNotification('没有可复制的内容！', 'error');
            return;
        }

        try {
            // 优先使用现代API
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                this.showNotification('已复制到剪贴板！', 'success');
            } else {
                // 降级方案
                this.fallbackCopyTextToClipboard(text);
            }
        } catch (err) {
            console.error('复制失败:', err);
            this.fallbackCopyTextToClipboard(text);
        }
    }

    /**
     * 降级复制方案
     */
    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                this.showNotification('已复制到剪贴板！', 'success');
            } else {
                this.showNotification('复制失败，请手动复制文本！', 'error');
            }
        } catch (err) {
            console.error('降级复制也失败了:', err);
            this.showNotification('复制失败，请手动复制文本！', 'error');
        }

        document.body.removeChild(textArea);
    }

    /**
     * 加载示例文本
     */
    loadSample() {
        const sampleText = `这是一个示例文本，包含各种需要清理的内容：

    太多的    空格    和    制表符

    

重复的行
重复的行
重复的行

<p>HTML标签内容</p>
<div class="example">更多HTML内容</div>

包含一些URL链接：https://www.example.com 和 http://test.org

还有邮箱地址：test@example.com 和 user@domain.org

标点符号：，。！？；：""''（）【】

数字123和456以及789

空行也会被清理。

自定义内容：2023-12-25 11:30:45
电话号码：138-0013-8000`;

        this.inputText.value = sampleText;
        this.updateTextStats();
        this.showNotification('示例文本已加载！', 'success');
        
        // 滚动到顶部
        this.inputText.scrollTop = 0;
        this.inputText.focus();
    }

    /**
     * 重置所有选项和文本
     */
    resetAll() {
        // 确认对话框
        if (this.inputText.value.trim() || this.outputText.value.trim()) {
            if (!confirm('确定要重置所有内容吗？这将清空所有文本和设置。')) {
                return;
            }
        }

        // 清空文本
        this.inputText.value = '';
        this.outputText.value = '';

        // 重置所有复选框
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });

        // 重置单选按钮到默认选项
        const defaultRadio = document.querySelector('input[name="caseConversion"][value="none"]');
        if (defaultRadio) {
            defaultRadio.checked = true;
        }

        // 清空自定义正则
        document.getElementById('customRegex').value = '';

        // 禁用撤销按钮
        document.getElementById('undoClean').disabled = true;

        // 清空历史记录
        this.history = [];
        this.currentHistoryIndex = -1;

        // 更新统计信息
        this.updateTextStats();

        this.showNotification('已重置所有选项！', 'success');
    }

    /**
     * 显示通知消息
     */
    showNotification(message, type = 'success') {
        // 移除现有通知
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            notification.remove();
        });

        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // 添加到页面
        document.body.appendChild(notification);

        // 自动消失
        setTimeout(() => {
            notification.style.animation = 'slideOutNotification 0.5s ease-out forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }

    /**
     * 导出功能（未来扩展）
     */
    exportText(format = 'txt') {
        const text = this.outputText.value;
        if (!text.trim()) {
            this.showNotification('没有可导出的内容！', 'error');
            return;
        }

        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cleaned_text_${new Date().toISOString().slice(0, 10)}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification(`文本已导出为 ${format.toUpperCase()} 文件！`, 'success');
    }
}

// 添加通知动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutNotification {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new TextCleaner();
    
    // 添加键盘快捷键提示
    const helpText = document.createElement('div');
    helpText.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 10px 15px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 999;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    helpText.innerHTML = `
        <strong>快捷键：</strong><br>
        Ctrl+Enter: 开始清理<br>
        Ctrl+R: 重置所有<br>
        Ctrl+Z: 撤销操作
    `;
    
    document.body.appendChild(helpText);
    
    // 显示快捷键提示
    let helpTimeout;
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            helpText.style.opacity = '1';
            clearTimeout(helpTimeout);
            helpTimeout = setTimeout(() => {
                helpText.style.opacity = '0';
            }, 2000);
        }
    });
});