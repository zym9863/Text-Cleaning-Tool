// 文本清理工具核心功能
class TextCleaner {
    constructor() {
        this.init();
    }

    init() {
        // 获取DOM元素
        this.inputText = document.getElementById('inputText');
        this.outputText = document.getElementById('outputText');

        // 绑定事件
        this.bindEvents();
    }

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

        // 自定义正则按钮
        document.getElementById('applyCustomRegex').addEventListener('click', () => this.applyCustomRegex());
    }

    // 主要清理功能
    cleanText() {
        let text = this.inputText.value;

        if (!text.trim()) {
            alert('请输入需要清理的文本！');
            return;
        }

        // 应用各种清理功能
        text = this.applyBasicCleaning(text);
        text = this.applyCaseConversion(text);
        text = this.applyAdvancedCleaning(text);
        text = this.applyCustomRegexCleaning(text);

        this.outputText.value = text;
        this.showNotification('文本清理完成！');
    }

    // 基础清理功能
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

    // 字符转换功能
    applyCaseConversion(text) {
        const caseOption = document.querySelector('input[name="caseConversion"]:checked').value;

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

    // 高级清理功能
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

    // 自定义正则表达式清理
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
            alert('正则表达式格式错误：' + error.message);
            return text;
        }
    }

    // 工具方法
    clearInput() {
        this.inputText.value = '';
        this.inputText.focus();
    }

    clearOutput() {
        this.outputText.value = '';
    }

    copyOutput() {
        const text = this.outputText.value;
        if (!text.trim()) {
            alert('没有可复制的内容！');
            return;
        }

        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('已复制到剪贴板！');
        }).catch(err => {
            console.error('复制失败:', err);
            // 降级方案：使用传统方法
            this.fallbackCopyTextToClipboard(text);
        });
    }

    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                this.showNotification('已复制到剪贴板！');
            }
        } catch (err) {
            console.error('降级复制也失败了:', err);
        }

        document.body.removeChild(textArea);
    }

    loadSample() {
        const sampleText = `这是一个示例文本，包含各种需要清理的内容：

    太多的    空格    和    制表符


重复的行
重复的行
重复的行

<p>HTML标签</p>
<div>更多HTML内容</div>

包含一些URL链接：https://www.example.com 和 http://test.org

还有邮箱地址：test@example.com 和 user@domain.org

标点符号：，。！？；：""''（）

数字123和456

空行也会被清理。

自定义内容：2023-12-25 11:30:45`;
        this.inputText.value = sampleText;
        this.showNotification('示例文本已加载！');
    }

    resetAll() {
        // 清空文本
        this.inputText.value = '';
        this.outputText.value = '';

        // 重置所有复选框
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => checkbox.checked = false);

        // 重置单选按钮
        document.querySelector('input[name="caseConversion"][value="none"]').checked = true;

        // 清空自定义正则
        document.getElementById('customRegex').value = '';

        this.showNotification('已重置所有选项！');
    }

    // 显示通知
    showNotification(message) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;

        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#4caf50',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '4px',
            zIndex: '1000',
            fontSize: '14px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
            animation: 'slideIn 0.3s ease-out'
        });

        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // 3秒后自动消失
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
                if (style.parentNode) {
                    document.head.removeChild(style);
                }
            }, 300);
        }, 3000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new TextCleaner();
});