# 📚 TOEFL Reading Sentence-by-Sentence Learning

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26-orange.svg)
![CSS3](https://img.shields.io/badge/CSS3-1572B6-blue.svg)

**一个优雅的托福阅读逐句学习工具，帮助您高效提升英语阅读能力**

[特性](#-特性) • [快速开始](#-快速开始) • [使用说明](#-使用说明) • [项目结构](#-项目结构) • [贡献](#-贡献) • [许可证](#-许可证)

![Preview](https://img.shields.io/badge/Preview-Live-brightgreen)

</div>

---

## 💡 为什么选择逐句学习？

本应用提供的阅读材料均为**托福真题**，这些文章内容专业、难度较高，对于英语学习者来说挑战不小。

**传统阅读方式的问题：**
- 📖 面对长篇文章，容易产生畏难情绪
- 😰 一次性阅读大量内容，压力大、效率低
- 📉 遇到不懂的句子容易卡住，影响学习信心

**逐句学习的优势：**
- ✨ **从易到难**：一句一句攻克，循序渐进，降低学习难度
- 🎯 **专注高效**：每次只关注一个句子，更容易理解和记忆
- 💪 **建立信心**：逐步积累成就感，消除畏难心理
- 🔄 **循环巩固**：可以反复学习同一句话，直到完全理解

通过逐句学习，让托福阅读从"难以攀登的高山"变成"一步一个脚印的阶梯"，让学习变得更加轻松、高效！

---

## ✨ 特性

- 🎯 **逐句学习**：一句一句地学习托福真题，循序渐进，降低学习难度
- ⚡ **智能翻译**：显示句子时自动后台翻译，点击空格瞬间显示，无需等待
- 📖 **单词释义**：鼠标悬停即可查看单词中文释义（使用API实时翻译）
- 🔤 **即时翻译**：按空格键立即显示完整句子翻译，理解更深入
- 🔊 **语音朗读**：支持英文句子朗读，练习听力和发音
- ⌨️ **键盘快捷键**：支持空格键、方向键等快捷操作
- 🎨 **护眼配色**：采用绿色护眼主题，长时间学习不累眼
- 📱 **响应式设计**：支持各种屏幕尺寸，随时随地学习
- 📁 **灵活使用**：只需上传英文文档即可，系统自动提供翻译
- 🚀 **即开即用**：可直接双击打开，无需复杂配置

## 🚀 快速开始（3种方式任选其一）

### ⭐ 方法一：一键启动（最简单，推荐）

**Windows用户：**
1. 下载项目到本地
2. 双击 `start.bat` 文件
3. 浏览器自动打开 `http://localhost:8000`

**Mac/Linux用户：**
1. 下载项目到本地
2. 终端运行：`chmod +x start.sh && ./start.sh`
3. 浏览器访问 `http://localhost:8000`

> 💡 **提示**：如果提示找不到Python，请先安装 [Python 3.x](https://www.python.org/downloads/)

### 📁 方法二：直接打开 + 文件上传（无需任何配置）

1. **直接双击** `index.html` 文件
2. 点击"🚀 开始学习"
3. 在页面上传你的英文和中文docx文档
4. 立即开始学习！

> ✅ **优点**：无需安装任何软件，下载即用

### 🔧 方法三：手动启动服务器

如果你熟悉命令行：

```bash
# 1. 进入项目目录
cd toefl-reading

# 2. 启动服务器
python3 -m http.server 8000

# 3. 浏览器访问
open http://localhost:8000
```

## 📋 使用说明

### 基本操作

1. **查看单词释义**：将鼠标悬停在任意单词上，即可查看中文意思
2. **显示翻译**：按 `空格键` 显示当前句子的完整中文翻译
3. **下一句**：显示翻译后，再次按 `空格键` 或点击"下一句"按钮
4. **上一句**：点击"上一句"按钮返回上一句
5. **朗读**：点击"🔊 朗读"按钮播放当前句子
6. **停止朗读**：朗读时点击"⏹️ 停止"按钮

### 键盘快捷键

| 按键 | 功能 |
|------|------|
| `空格键` | 显示翻译 / 下一句 |
| `←` | 上一句 |
| `→` | 下一句 |

### 文档格式要求

- **英文文档**：`TOEFL_reading_passages_only.docx`
- **中文文档**：`TOEFL_reading_passages_only-2.docx`
- 文档需要一一对应，建议按段落对齐
- 支持 Word (.docx) 格式

## 📁 项目结构

```
toefl-reading/
├── index.html              # 欢迎页面
├── study.html              # 学习主页面
├── app.js                  # 核心JavaScript逻辑
├── style.css               # 样式文件
├── start.sh                # Linux/Mac 启动脚本
├── start.bat               # Windows 启动脚本
├── README.md               # 项目说明文档
├── LICENSE                 # 开源许可证
└── TOEFL_reading_passages_only.docx      # 英文文档（示例）
    TOEFL_reading_passages_only-2.docx    # 中文文档（示例）
```

## 🛠️ 技术栈

- **前端框架**: 纯 JavaScript (ES6+)
- **文档解析**: [Mammoth.js](https://github.com/mwilliamson/mammoth.js)
- **语音合成**: Web Speech API
- **样式**: CSS3 (响应式设计)

## 🎯 适用场景

- ✅ 托福阅读备考
- ✅ 英语阅读能力提升
- ✅ 词汇量扩展
- ✅ 句子理解训练
- ✅ 自学英语材料

## 💡 使用技巧

1. **专注学习**：一次只看一句，充分理解后再继续
2. **词汇积累**：遇到生词及时查看释义，积累词汇
3. **翻译对照**：先自己理解，再查看翻译验证
4. **反复练习**：可以重复学习同一篇文章，加深理解

## 🤝 贡献

欢迎贡献代码、提出建议或报告问题！

### 贡献方式

1. **Fork** 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 **Pull Request**

### 报告问题

如果您发现了bug或有改进建议，请提交 [Issue](https://gitee.com/your-username/toefl-reading/issues)。

## 📝 更新日志

### v1.0.0 (2024)

- ✨ 初始版本发布
- ✨ 支持逐句学习功能
- ✨ 单词悬停显示释义
- ✨ 语音朗读功能
- ✨ 护眼配色方案
- ✨ 响应式设计

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源协议。

## ⭐ Star History

如果这个项目对您有帮助，请给我们一个 Star ⭐！

## 📧 联系方式

- **Gitee**: [https://gitee.com/alvin_LYX/toefl-reading](https://gitee.com/alvin_LYX/toefl-reading)
- **GitHub**: [https://github.com/qyxa123/toefl-reading](https://github.com/qyxa123/toefl-reading)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

<div align="center">

**Made with ❤️ for TOEFL learners**

⭐ Star this repo if you find it helpful!

</div>
