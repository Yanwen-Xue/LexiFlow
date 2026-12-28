# LexiFlow — Cross-Platform English Learning App (IELTS + Daily & Slang + Multi-AI Tutor)

[![Build Android APK](https://github.com/Yanwen-Xue/LexiFlow/actions/workflows/build-apk.yml/badge.svg)](https://github.com/Yanwen-Xue/LexiFlow/actions/workflows/build-apk.yml)

**English** | **[中文说明](#中文说明)**

**LexiFlow** is a cross-platform English learning app designed for **Android (APK)**, **Windows/macOS (Desktop PWA)**, and **iOS (Web App)**. It combines a **7,300+ word IELTS & Oxford Daily vocabulary bank**, **78 word roots & affixes**, **40 everyday slang & idioms**, **24 bilingual reading passages with quizzes**, and a **multi-provider AI Tutor** (Doubao, Google Gemini, Aliyun Qwen, DeepSeek, and local Ollama Qwen).

---

## Key Features (English)

- **Dual-Track Learning Mode (`IELTS` vs `Daily & Slang`)**: Switch globally between IELTS Academic preparation and everyday conversational English, with a modular architecture ready for future Japanese and Spanish language packs.
- **7,347-Word Vocabulary Bank + SM-2 Spaced Repetition**:
  - Combines **3,575 IELTS core words**, **3,710 Oxford 3000/5000 daily & advanced words**, and curated deep-dive entries.
  - Includes UK/US phonetics, bilingual definitions, morphological root/affix breakdowns for 3,400+ words, collocations, IELTS synonyms, and example sentences.
  - Supports **Flashcards**, **Multiple-Choice Quizzes**, **Spelling Tests**, automatic **Mistake Book**, and **Bulk Wordlist Import**.
- **78 Word Roots, Prefixes & Suffixes**: 45 high-yield Latin/Greek roots, 18 prefixes, and 15 suffixes with word-formation formulas and clickable word families.
- **40 Everyday Slang & Idioms**: Natural spoken idioms, modern slang, and workplace expressions with literal vs. real meanings, usage notes, TTS audio, and one-click saving to the wordbook.
- **Listening, Dictation & Shadowing**: Built-in UK (`en-GB`) / US (`en-US`) speech synthesis, `0.7x–1.2x` speed control, word/sentence dictation with word-by-word diffing, and speech-recognition shadowing.
- **24 Bilingual Short Articles & Dialogues**: 12 IELTS Academic passages + 12 Daily/Travel/Workplace/Slang dialogues with clickable word lookup, key-word preview chips, adjustable font size, and comprehension quizzes.
- **Multi-Provider AI Tutor**:
  - Supports **Doubao (Volcengine Ark)**, **Google Gemini**, **Aliyun Qwen (DashScope)**, **DeepSeek**, and **Local Ollama (Qwen)**.
  - Includes **4 Roleplay Scenarios** (IELTS Examiner, Daily Small Talk, Travel Abroad, Job Interview), **IELTS Writing & Grammar Grader**, **Custom Bilingual Article Generator**, and **One-Click AI Word Deep Dive**.
- **Offline-First & Data Backup**: Full offline caching (Service Worker + local JSON dictionary), 28-day learning heatmap, streak tracking, and JSON export/import backup.

## Quick Start

### 1. Android APK (Auto-Built via GitHub Actions)
1. Go to the **[Actions](https://github.com/Yanwen-Xue/LexiFlow/actions)** tab in this repository.
2. Open the latest successful **Build Android APK (LexiFlow)** run and download **`LexiFlow-Android-APK`** from the **Artifacts** section.
3. Unzip and install `LexiFlow-Android.apk` on your Android phone.
4. Open **Settings (数据与设置)** inside the app to select **Doubao** or **Google Gemini** and enter your API Key.

### 2. Windows / macOS Desktop (PWA + Local Ollama Qwen)
1. *(Optional, for free offline local Qwen)* Double-click `setup-qwen.bat` to install Ollama and pull `qwen2.5:7b` (or `qwen2.5:3b`).
2. Double-click `start.bat` (or run `node server.js --open`).
3. Open `http://localhost:3456` in Chrome/Edge and click the **Install App** icon in the address bar.
4. Phones on the same Wi-Fi can open the LAN URL printed in the terminal to share your PC's local Ollama Qwen.

---

<a id="中文说明"></a>
## 中文说明

**LexiFlow** 是一款支持 **安卓安装包（APK）**、**Windows/macOS 电脑桌面应用（PWA）** 与 **iPhone（添加到主屏幕）** 的跨平台英语学习软件，内置 **7,347 词雅思与牛津日常大词库**、**78 组词根词缀**、**40 组地道俚语习语**、**24 篇双语短文与自测**，并支持接入 **豆包、Google Gemini、阿里云通义千问、DeepSeek** 以及 **电脑本地 Ollama Qwen**。

### 核心功能

1. **双轨学习模式 + 多语言架构预留**
   - 顶部一键切换 **「📚 全部」 / 「🎓 雅思专攻」 / 「💬 日常与俚语」**，背单词、听力、阅读和 AI 外教同步联动；底层已预留多语言结构，后续可扩展日语、西班牙语。
2. **7,347 词大词库 + SM-2 间隔重复记忆**
   - 整合 **3,575 个雅思核心词** + **3,710 个 Oxford 3000/5000 日常进阶词** + 精选深度精讲词条（去重共 7,347 词），其中 3,400+ 词带自动构词/词根词缀解析。
   - 支持 **闪卡记忆、词义选择、拼写测验**、自动 **错题本**、生词本检索分页与 **批量导入词表**。
3. **78 组词根词缀库**
   - 细分为 **45 组核心词根** + **18 组高频前缀** + **15 组高频后缀**，附构词公式与可点击派生词族。
4. **40 组地道俚语与习语**
   - 覆盖日常口语、现代俚语、职场高频与雅思加分表达，提供字面/真实含义对比、例句朗读与一键收藏。
5. **听力、听写与口语跟读**
   - 支持英式 (`en-GB`) / 美式 (`en-US`) 发音切换、`0.7x / 0.75x / 1.0x / 1.2x` 倍速播放、单词与例句听写逐词核对、口语跟读识别。
6. **24 篇双语短文阅读与自测**
   - **12 篇雅思高频话题阅读** + **12 篇日常/旅行/餐厅/租房/就医/职场情景对话**，支持核心词预习、点词查词根、双语切换、逐段朗读与阅读理解测验。
7. **多模型 AI 外教（手机 & 电脑通用）**
   - 支持 **🔥 豆包 Doubao（火山引擎方舟）**、**✨ Google Gemini**、**☁️ 阿里云通义千问 Qwen**、**🌊 DeepSeek** 以及 **💻 电脑本地 Ollama Qwen**。
   - 提供 **情景口语外教**、**雅思作文/句子批改**、**AI 定制双语短文** 与 **任意单词深度精讲**。
8. **学习统计与数据备份**
   - 提供连续打卡天数、近 28 天学习热力日历、词汇掌握分布，支持 **JSON 一键导出/导入备份**，跨设备迁移无忧。

### 快速使用

- **安卓手机安装 APK**：在仓库 **[Actions](https://github.com/Yanwen-Xue/LexiFlow/actions)** 页面点开最新的 `Build Android APK (LexiFlow)`，在底部 **Artifacts** 下载 `LexiFlow-Android-APK` 解压安装即可；打开软件「数据与设置」填入豆包或 Gemini 的 API Key 即可随时随地用 AI 外教。
- **电脑端运行与安装**：双击 `start.bat` 启动并自动打开 `http://localhost:3456`，在 Chrome/Edge 地址栏右侧点击「安装应用」即可成为独立桌面软件；如需电脑免费离线本地 Qwen，首次双击 `setup-qwen.bat` 即可一键配置 Ollama。
