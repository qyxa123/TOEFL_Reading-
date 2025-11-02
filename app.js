// 全局变量
let englishSentences = [];
let chineseSentences = [];
let currentSentenceIndex = 0;
let wordDictionary = {}; // 存储单词和中文释义的映射
let translationCache = {}; // 缓存翻译结果，key是句子索引

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadDocuments();
        // 如果loadDocuments没有加载文档（自动加载失败），会显示上传选项
        // 如果成功加载，会继续显示句子
        if (englishSentences.length > 0) {
            displaySentence(currentSentenceIndex);
        }
    } catch (error) {
        console.error('加载错误:', error);
        showError(error.message);
        // 如果加载失败，显示文件上传选项
        showUploadOption();
    }
});

// 加载docx文件
async function loadDocuments() {
    const loadingDiv = document.getElementById('loading');
    const studyContent = document.getElementById('study-content');
    
    try {
        // 尝试自动加载文档（如果在HTTP服务器下运行）
        let englishText = '';
        let chineseText = '';
        
        if (window.location.protocol !== 'file:') {
            // 在HTTP服务器下，尝试自动加载
            try {
                const englishResponse = await fetch('TOEFL_reading_passages_only.docx');
                if (englishResponse.ok) {
                    const englishArrayBuffer = await englishResponse.arrayBuffer();
                    const englishResult = await mammoth.extractRawText({ arrayBuffer: englishArrayBuffer });
                    englishText = englishResult.value;
                }
            } catch (e) {
                console.log('自动加载英文文档失败，将使用文件上传');
            }
            
            try {
                const chineseResponse = await fetch('TOEFL_reading_passages_only-2.docx');
                if (chineseResponse.ok) {
                    const chineseArrayBuffer = await chineseResponse.arrayBuffer();
                    const chineseResult = await mammoth.extractRawText({ arrayBuffer: chineseArrayBuffer });
                    chineseText = chineseResult.value;
                }
            } catch (e) {
                console.log('自动加载中文文档失败，将使用文件上传');
            }
        }
        
        // 如果自动加载失败，显示文件上传选项
        if (!englishText) {
            loadingDiv.style.display = 'none';
            showUploadOption();
            return; // 不抛出错误，直接显示上传选项
        }
        
        // 处理英文文档：分割句子
        const englishParagraphs = splitIntoParagraphs(englishText);
        englishSentences = [];
        englishParagraphs.forEach(paragraph => {
            const sentences = splitParagraphIntoSentences(paragraph);
            englishSentences.push(...sentences);
        });
        
        // 处理中文文档（如果提供）
        if (chineseText) {
            const chineseParagraphs = splitIntoParagraphs(chineseText);
            chineseSentences = [];
            chineseParagraphs.forEach(paragraph => {
                const sentences = splitParagraphIntoSentences(paragraph);
                chineseSentences.push(...sentences);
            });
        } else {
            // 如果没有中文文档，清空数组（将使用API翻译）
            chineseSentences = [];
        }
        
        if (englishSentences.length === 0) {
            throw new Error('未能从文档中提取到有效句子，请检查文档格式');
        }
        
        // 构建单词字典（从英文和中文对照中提取）
        buildWordDictionary(englishText, chineseText);
        
        loadingDiv.style.display = 'none';
        studyContent.style.display = 'block';
        
        updateProgress();
        
        // 绑定键盘事件
        document.addEventListener('keydown', handleKeyPress);
        
        // 显示第一句并预加载前几句翻译
        if (englishSentences.length > 0) {
            displaySentence(0);
            // 预加载前几句的翻译（提升体验）
            for (let i = 0; i < Math.min(3, englishSentences.length); i++) {
                preloadTranslation(i);
            }
        }
        
    } catch (error) {
        loadingDiv.style.display = 'none';
        throw error;
    }
}

// 将文本按段落分割
function splitIntoParagraphs(text) {
    // 清理文本：移除多余的空白字符，但保留段落分隔
    const paragraphs = text
        .split(/\n\s*\n|\r\n\r\n/) // 按双换行分割段落
        .map(p => p.replace(/\s+/g, ' ').trim())
        .filter(p => p.length > 0);
    
    // 如果没有段落分隔，尝试按其他方式分割
    if (paragraphs.length <= 1) {
        // 尝试按段落标识符分割
        const parts = text.split(/(?=\d+[\.\、]\s*)/); // 匹配 "1. " 或 "1、"
        return parts.map(p => p.replace(/\s+/g, ' ').trim()).filter(p => p.length > 0);
    }
    
    return paragraphs;
}

// 将段落分割成句子
function splitParagraphIntoSentences(paragraph) {
    const cleanedText = paragraph.replace(/\s+/g, ' ').trim();
    const sentenceEndings = /([.!?。！？])(\s+|$)/g;
    const sentences = [];
    let lastIndex = 0;
    let match;
    
    while ((match = sentenceEndings.exec(cleanedText)) !== null) {
        const sentence = cleanedText.substring(lastIndex, match.index + 1).trim();
        if (sentence.length > 3) {
            sentences.push(sentence);
        }
        lastIndex = match.index + match[0].length;
    }
    
    const lastSentence = cleanedText.substring(lastIndex).trim();
    if (lastSentence.length > 3) {
        sentences.push(lastSentence);
    }
    
    return sentences;
}

// 将文本分割成句子（改进版：先按段落对齐）
function splitIntoSentences(text) {
    // 先按段落分割
    const paragraphs = splitIntoParagraphs(text);
    
    // 如果只有一个段落，直接分割句子
    if (paragraphs.length === 1) {
        return splitParagraphIntoSentences(paragraphs[0]);
    }
    
    // 多个段落：先按段落对齐，再分割句子
    const allSentences = [];
    paragraphs.forEach(paragraph => {
        const sentences = splitParagraphIntoSentences(paragraph);
        allSentences.push(...sentences);
    });
    
    return allSentences;
}

// 构建单词字典（简单版本：可以从中文翻译中提取单词含义）
function buildWordDictionary(englishText, chineseText) {
    // 这里是一个简化版本
    // 实际应用中，你可能需要预先准备一个完整的单词字典
    // 或者使用在线API来获取单词释义
    
    // 简单实现：提取常见单词的基本含义
    const commonWords = {
        'the': '这/那',
        'a': '一个',
        'an': '一个',
        'is': '是',
        'are': '是',
        'was': '是（过去）',
        'were': '是（过去）',
        'be': '是',
        'been': '是（过去分词）',
        'have': '有',
        'has': '有',
        'had': '有（过去）',
        'do': '做',
        'does': '做',
        'did': '做（过去）',
        'will': '将会',
        'would': '会',
        'can': '能',
        'could': '能',
        'should': '应该',
        'may': '可能',
        'might': '可能',
        'must': '必须',
        'this': '这个',
        'that': '那个',
        'these': '这些',
        'those': '那些',
        'it': '它',
        'they': '他们',
        'we': '我们',
        'you': '你/你们',
        'he': '他',
        'she': '她',
        'I': '我',
        'to': '到/向',
        'of': '的',
        'and': '和',
        'in': '在...里',
        'for': '为了',
        'on': '在...上',
        'with': '和...一起',
        'as': '作为',
        'by': '通过',
        'from': '从',
        'at': '在',
        'about': '关于',
        'into': '进入',
        'through': '通过',
        'during': '在...期间',
        'including': '包括',
        'against': '反对',
        'among': '在...之中',
        'throughout': '贯穿',
        'despite': '尽管',
        'towards': '朝向',
        'upon': '在...之上',
        'concerning': '关于',
        'to': '到',
        'but': '但是',
        'or': '或者',
        'if': '如果',
        'because': '因为',
        'when': '当...时候',
        'where': '在哪里',
        'why': '为什么',
        'how': '如何',
        'what': '什么',
        'which': '哪一个',
        'who': '谁',
        'whose': '谁的',
        'whom': '谁（宾格）',
        'all': '所有',
        'each': '每个',
        'every': '每个',
        'both': '两者都',
        'either': '要么',
        'neither': '都不',
        'one': '一个',
        'another': '另一个',
        'much': '很多',
        'many': '许多',
        'more': '更多',
        'most': '最多',
        'other': '其他',
        'such': '这样的',
        'no': '不',
        'any': '任何',
        'some': '一些',
        'few': '很少',
        'little': '少的',
        'own': '自己的',
        'same': '同样的',
        'so': '所以',
        'than': '比',
        'too': '也',
        'very': '非常',
        'just': '只是',
        'now': '现在',
        'then': '然后',
        'here': '这里',
        'there': '那里',
        'when': '当...时候',
        'where': '哪里',
        'why': '为什么',
        'how': '怎样',
        'all': '全部',
        'any': '任何',
        'both': '两者',
        'each': '每个',
        'few': '很少',
        'more': '更多',
        'most': '大多数',
        'other': '其他',
        'some': '一些',
        'such': '这样的',
        'no': '不',
        'nor': '也不',
        'not': '不',
        'only': '仅仅',
        'own': '自己的',
        'same': '同样的',
        'so': '所以',
        'than': '比',
        'too': '也',
        'very': '非常',
        'can': '能够',
        'will': '将要',
        'just': '只是',
        'should': '应该',
        "I'm": '我是',
        "you're": '你是',
        "he's": '他是',
        "she's": '她是',
        "it's": '它是',
        "we're": '我们是',
        "they're": '他们是',
        "I've": '我有',
        "you've": '你有',
        "we've": '我们有',
        "they've": '他们有',
        "I'd": '我会',
        "you'd": '你会',
        "he'd": '他会',
        "she'd": '她会',
        "we'd": '我们会',
        "they'd": '他们会',
        "I'll": '我将',
        "you'll": '你将',
        "he'll": '他将',
        "she'll": '她将',
        "we'll": '我们将',
        "they'll": '他们将',
        "isn't": '不是',
        "aren't": '不是',
        "wasn't": '不是（过去）',
        "weren't": '不是（过去）',
        "hasn't": '没有',
        "haven't": '没有',
        "hadn't": '没有（过去）',
        "doesn't": '不做',
        "don't": '不做',
        "didn't": '不做（过去）',
        "won't": '不会',
        "wouldn't": '不会',
        "can't": '不能',
        "couldn't": '不能',
        "shouldn't": '不应该',
        "mustn't": '不可以',
        "mightn't": '可能不',
        "mayn't": '可能不'
    };
    
    Object.assign(wordDictionary, commonWords);
    
    // 注意：这是一个简化版本。在实际应用中，你应该：
    // 1. 使用更完整的单词字典
    // 2. 或者集成在线词典API（如有道词典、金山词霸等）
    // 3. 或者从中文翻译中智能匹配单词含义
}

// 获取单词的中文释义（使用API翻译）
async function getWordTranslation(word) {
    // 清理单词：移除标点，转小写
    let cleanWord = word.toLowerCase().replace(/[.,!?;:()\[\]{}"'']/g, '');
    
    // 处理所有格和缩写
    cleanWord = cleanWord.replace(/'s$/, '').replace(/'ll$/, '').replace(/'re$/, '').replace(/'ve$/, '').replace(/'d$/, '').replace(/n't$/, '');
    
    // 如果是常见功能词，先检查本地字典（速度快）
    if (wordDictionary[cleanWord]) {
        return wordDictionary[cleanWord];
    }
    
    // 如果单词太短或者是常见词，直接返回
    if (cleanWord.length < 2) {
        return cleanWord;
    }
    
    // 使用API翻译单词
    try {
        const translation = await translateWithAPI(cleanWord);
        // API翻译可能返回整个句子，只取第一个词或短语
        return translation.split(/[,，\s]/)[0] || translation;
    } catch (error) {
        // API失败时，返回单词本身
        return `[${cleanWord}]`;
    }
}

// 显示句子
function displaySentence(index) {
    if (index < 0 || index >= englishSentences.length) {
        return;
    }
    
    // 切换句子时停止当前朗读
    stopSpeak();
    
    currentSentenceIndex = index;
    const sentence = englishSentences[index];
    const sentenceDisplay = document.getElementById('sentence-display');
    
    // 隐藏翻译
    document.getElementById('translation-container').classList.remove('show');
    
    // 将句子分割成单词和标点符号
    // 使用正则表达式匹配单词（包括连字符和撇号）和标点符号
    const tokens = sentence.match(/[\w'-]+|[.,!?;:()\[\]{}""'']|\s+/g) || [];
    sentenceDisplay.innerHTML = '';
    
    tokens.forEach((token) => {
        // 如果是单词（包含字母）
        if (/[\w'-]+/.test(token)) {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word';
            wordSpan.textContent = token;
            
            // 创建提示框
            const tooltip = document.createElement('span');
            tooltip.className = 'word-tooltip';
            tooltip.textContent = '加载中...';
            wordSpan.appendChild(tooltip);
            
            // 鼠标悬停事件
            wordSpan.addEventListener('mouseenter', async () => {
                const translation = await getWordTranslation(token);
                tooltip.textContent = translation;
            });
            
            sentenceDisplay.appendChild(wordSpan);
        } else {
            // 标点符号和空格直接显示
            sentenceDisplay.appendChild(document.createTextNode(token));
        }
    });
    
    updateProgress();
    updateButtons();
    
    // 后台预加载翻译（不等待，异步执行）
    preloadTranslation(index);
    
    // 不再自动朗读，需要用户手动点击朗读按钮
}

// 预加载翻译（后台异步执行）
async function preloadTranslation(index) {
    if (index < 0 || index >= englishSentences.length) {
        return;
    }
    
    // 如果已经有缓存的翻译，就不需要重新翻译
    if (translationCache[index]) {
        return;
    }
    
    // 后台开始翻译
    try {
        const translation = await translateWithAPI(englishSentences[index]);
        translationCache[index] = translation;
    } catch (error) {
        // 翻译失败，缓存错误标记
        translationCache[index] = null;
        console.error('预加载翻译失败:', error);
    }
}

// 显示翻译（优先使用缓存，如果没有则实时翻译）
async function showTranslation() {
    const translationText = document.getElementById('translation-text');
    const translationContainer = document.getElementById('translation-container');
    
    if (currentSentenceIndex >= englishSentences.length) {
        return;
    }
    
    // 先检查缓存
    if (translationCache[currentSentenceIndex]) {
        // 有缓存，直接显示
        translationText.innerHTML = `<span class="api-translation">${translationCache[currentSentenceIndex]}</span>`;
        translationContainer.classList.add('show');
    } else {
        // 没有缓存，显示加载状态并实时翻译
        translationText.innerHTML = '<span class="loading-text">正在翻译...</span>';
        translationContainer.classList.add('show');
        
        try {
            const apiTranslation = await translateWithAPI(englishSentences[currentSentenceIndex]);
            translationCache[currentSentenceIndex] = apiTranslation; // 缓存结果
            translationText.innerHTML = `<span class="api-translation">${apiTranslation}</span>`;
        } catch (error) {
            translationText.innerHTML = '<span class="error-text">翻译失败，请检查网络连接</span>';
        }
    }
}

// 使用翻译API获取翻译
async function translateWithAPI(text) {
    if (!text || text.trim().length === 0) {
        return '';
    }
    
    // 方法1: 使用MyMemory Translation API（免费，无需API key）
    try {
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`
        );
        const data = await response.json();
        
        if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
            return data.responseData.translatedText;
        }
    } catch (error) {
        console.error('MyMemory API 翻译失败:', error);
    }
    
    // 方法2: 备用 - 使用Google Translate（需要配置或使用其他免费API）
    // 这里可以添加其他翻译API作为备用
    
    throw new Error('翻译服务暂时不可用');
}

// 下一句
function nextSentence() {
    if (currentSentenceIndex < englishSentences.length - 1) {
        const nextIndex = currentSentenceIndex + 1;
        displaySentence(nextIndex);
        
        // 预加载下一句的翻译（如果还有下一句）
        if (nextIndex + 1 < englishSentences.length) {
            preloadTranslation(nextIndex + 1);
        }
    }
}

// 上一句
function previousSentence() {
    if (currentSentenceIndex > 0) {
        displaySentence(currentSentenceIndex - 1);
    }
}

// 更新进度
function updateProgress() {
    const progressDiv = document.getElementById('progress');
    progressDiv.textContent = `第 ${currentSentenceIndex + 1} / ${englishSentences.length} 句`;
}

// 更新按钮状态
function updateButtons() {
    document.getElementById('prev-btn').disabled = currentSentenceIndex === 0;
    document.getElementById('next-btn').disabled = currentSentenceIndex === englishSentences.length - 1;
}

// 键盘事件处理
function handleKeyPress(event) {
    if (event.code === 'Space' && event.target.tagName !== 'INPUT' && event.target.tagName !== 'TEXTAREA') {
        event.preventDefault();
        if (document.getElementById('translation-container').classList.contains('show')) {
            // 如果已经显示翻译，按空格键进入下一句
            nextSentence();
        } else {
            // 显示翻译
            showTranslation();
        }
    } else if (event.code === 'ArrowLeft') {
        previousSentence();
    } else if (event.code === 'ArrowRight') {
        nextSentence();
    }
}

// 全局变量：存储当前朗读的utterance
let currentUtterance = null;
let isSpeaking = false;

// 朗读句子
function speakSentence(text) {
    if ('speechSynthesis' in window) {
        // 停止之前的朗读
        window.speechSynthesis.cancel();
        isSpeaking = false;
        updateSpeakButton();
        
        currentUtterance = new SpeechSynthesisUtterance(text);
        currentUtterance.lang = 'en-US';
        currentUtterance.rate = 0.9; // 稍微慢一点，方便学习
        currentUtterance.pitch = 1;
        currentUtterance.volume = 1;
        
        // 朗读开始
        currentUtterance.onstart = () => {
            isSpeaking = true;
            updateSpeakButton();
        };
        
        // 朗读结束
        currentUtterance.onend = () => {
            isSpeaking = false;
            updateSpeakButton();
        };
        
        // 朗读错误
        currentUtterance.onerror = () => {
            isSpeaking = false;
            updateSpeakButton();
        };
        
        window.speechSynthesis.speak(currentUtterance);
    }
}

// 停止朗读
function stopSpeak() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        isSpeaking = false;
        currentUtterance = null;
        updateSpeakButton();
    }
}

// 切换朗读/停止
function toggleSpeak() {
    if (isSpeaking) {
        stopSpeak();
    } else {
        speakCurrentSentence();
    }
}

// 更新朗读按钮状态
function updateSpeakButton() {
    const speakBtn = document.getElementById('speak-btn');
    const stopBtn = document.getElementById('stop-btn');
    
    if (isSpeaking) {
        speakBtn.style.display = 'none';
        stopBtn.style.display = 'inline-block';
    } else {
        speakBtn.style.display = 'inline-block';
        stopBtn.style.display = 'none';
    }
}

// 朗读当前句子
function speakCurrentSentence() {
    if (currentSentenceIndex < englishSentences.length) {
        speakSentence(englishSentences[currentSentenceIndex]);
    }
}

// 显示错误
function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.innerHTML = message.replace(/\n/g, '<br>');
    errorDiv.style.display = 'block';
    document.getElementById('loading').style.display = 'none';
}

// 显示文件上传选项
function showUploadOption() {
    document.getElementById('upload-area').style.display = 'block';
}

// 从上传的文件加载文档
async function loadUploadedFiles() {
    const englishFile = document.getElementById('english-file').files[0];
    const chineseFile = document.getElementById('chinese-file').files[0];
    
    if (!englishFile) {
        showError('请至少选择英文docx文件');
        return;
    }
    
    // 中文文件可选，如果没有就设为null
    const hasChineseFile = !!chineseFile;
    
    const loadingDiv = document.getElementById('loading');
    const uploadArea = document.getElementById('upload-area');
    const studyContent = document.getElementById('study-content');
    const errorDiv = document.getElementById('error');
    
    loadingDiv.style.display = 'block';
    uploadArea.style.display = 'none';
    errorDiv.style.display = 'none';
    
    try {
        // 读取英文文档
        const englishArrayBuffer = await englishFile.arrayBuffer();
        const englishResult = await mammoth.extractRawText({ arrayBuffer: englishArrayBuffer });
        const englishText = englishResult.value;
        
        // 读取中文文档（如果上传了）
        let chineseText = '';
        if (hasChineseFile) {
            const chineseArrayBuffer = await chineseFile.arrayBuffer();
            const chineseResult = await mammoth.extractRawText({ arrayBuffer: chineseArrayBuffer });
            chineseText = chineseResult.value;
        }
        
        // 处理英文文档：分割句子
        const englishParagraphs = splitIntoParagraphs(englishText);
        englishSentences = [];
        englishParagraphs.forEach(paragraph => {
            const sentences = splitParagraphIntoSentences(paragraph);
            englishSentences.push(...sentences);
        });
        
        // 处理中文文档（如果提供）
        if (hasChineseFile && chineseText) {
            const chineseParagraphs = splitIntoParagraphs(chineseText);
            chineseSentences = [];
            chineseParagraphs.forEach(paragraph => {
                const sentences = splitParagraphIntoSentences(paragraph);
                chineseSentences.push(...sentences);
            });
        } else {
            // 如果没有中文文档，清空数组（将使用API翻译）
            chineseSentences = [];
        }
        
        if (englishSentences.length === 0) {
            throw new Error('未能从文档中提取到有效句子，请检查文档格式');
        }
        
        // 构建单词字典
        buildWordDictionary(englishText, chineseText || '');
        
        loadingDiv.style.display = 'none';
        studyContent.style.display = 'block';
        
        updateProgress();
        
        // 绑定键盘事件
        document.addEventListener('keydown', handleKeyPress);
        
        // 显示第一句
        displaySentence(0);
        
        // 预加载前几句的翻译（提升体验）
        for (let i = 0; i < Math.min(3, englishSentences.length); i++) {
            preloadTranslation(i);
        }
        
    } catch (error) {
        loadingDiv.style.display = 'none';
        uploadArea.style.display = 'block';
        showError('处理文件失败: ' + error.message);
    }
}

// 刷新翻译（重新获取API翻译）
async function refreshTranslation() {
    if (currentSentenceIndex < englishSentences.length) {
        const translationText = document.getElementById('translation-text');
        translationText.innerHTML = '<span class="loading-text">正在翻译...</span>';
        
        try {
            const apiTranslation = await translateWithAPI(englishSentences[currentSentenceIndex]);
            translationText.innerHTML = `<span class="api-translation">${apiTranslation}</span>`;
        } catch (error) {
            translationText.innerHTML = '<span class="error-text">翻译失败，请检查网络连接或稍后重试</span>';
        }
    }
}

// 导出函数供HTML调用
window.nextSentence = nextSentence;
window.previousSentence = previousSentence;
window.speakCurrentSentence = speakCurrentSentence;
window.toggleSpeak = toggleSpeak;
window.stopSpeak = stopSpeak;
window.loadUploadedFiles = loadUploadedFiles;
window.refreshTranslation = refreshTranslation;

