<div align="center">

# 🛡️ DRAA-AI | درع الذكاء الاصطناعي

**Hybrid AI Cyber-Defense & Phishing Detection Platform**  
**منصة دفاعية هجينة لكشف التصيد الاحتيالي، الروابط المموهة، وتزييف الإيصالات بالذكاء الاصطناعي**

[![Live Demo](https://img.shields.io/badge/Live_Demo-draaai.vercel.app-00C853?style=for-the-badge&logo=vercel&logoColor=white)](https://draaai.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Built With](https://img.shields.io/badge/Built_With-React_%7C_Vite_%7C_TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=black)](#)

**[🚀 Launch Live App / افتح المنصة الحية الآن](https://draaai.vercel.app)**

</div>

---

## 🌍 Overview | نبذة عن المشروع

**English:**  
**DRAA-AI** is an open-source, privacy-first hybrid cyber-defense web application designed to protect users from phishing attacks, obfuscated URLs, malicious executable payloads (`.apk` / `.exe`), social engineering, and forged payment receipts. It combines **Zero-API Deterministic Security Rules** for instant offline/free scanning with a **Multi-Provider Multimodal AI Engine (BYOK)** for deep forensic analysis and viral visual alert generation.

**العربية:**  
**DRAA-AI (درع الذكاء الاصطناعي)** هي منصة دفاعية هجينة مفتوحة المصدر لحماية المستخدمين من هجمات التصيد الإلكتروني، الروابط المموهة، ملفات الاختراق التنفيذية (`.apk` / `.exe`)، الهندسة الاجتماعية، وتزييف الإيصالات البنكية. تجمع المنصة بين **الفحص الخوارزمي الفوري بدون مفتاح (Zero-API Hard Rules)** و**محرك ذكاء اصطناعي متعدد المزودين (BYOK)** للتحليل الجنائي العميق وتوليد بطاقات تحذير بصرية قابلة للمشاركة الفورية.

---

## ✨ Key Features | المميزات الرئيسية

- **⚡ Instant Deterministic Scanner (Zero-API):** Detects Punycode/Homograph attacks, URL shorteners, raw IP links, dangerous file extensions (`.apk`, `.exe`, `.bat`), and OTP harvesting patterns in milliseconds without requiring an API key.  
  *(فحص خوارزمي فوري ومجاني بدون مفتاح لكشف الروابط المموهة والمختصرة وملفات الاختراق وسرقة رموز التحقق).*
- **🧠 Multi-Provider BYOK AI Engine:** Seamlessly connects with **Google Gemini**, **OpenAI**, **Groq**, **Anthropic Claude**, **Z.AI (GLM)**, **DeepSeek**, **OpenRouter**, and local **Ollama** models using the user's own API key.  
  *(محرك ذكاء اصطناعي مرن يدعم كبرى المزودين العالميين والنماذج المحلية عبر مفتاح المستخدم الخاص).*
- **🖼️ Receipt & Screenshot Forensics (Vision AI):** Analyzes payment receipts and suspicious screenshots to detect visual tampering, font inconsistencies, and impersonation scams.  
  *(كاشف الإيصالات المزورة ولقطات الشاشة لاكتشاف التلاعب البصري في الحوالات البنكية ورسائل الانتحال).*
- **🛡️ Anti-Prompt Injection Hardening:** Strict sandboxing and delimiter isolation for untrusted inputs to prevent attackers from hijacking AI analysis verdicts.  
  *(تحصين صارم ضد حقن الأوامر لمنع المخترقين من تضليل نموذج الذكاء الاصطناعي).*
- **📲 Viral Alert Card Generator (PNG Export):** Exports high-resolution warning cards stamped with threat metrics and platform branding for instant sharing across WhatsApp, Telegram, and social media.  
  *(مولد بطاقات تحذير مصورة عالية الدقة لمشاركتها فوراً في مجموعات التواصل لتحذير الآخرين).*
- **🔒 100% Client-Side Privacy (Zero-Backend):** All processing and API key storage (`localStorage`) happen strictly inside the user's browser—no user messages or keys are ever sent to an intermediary server.  
  *(خصوصية مطلقة: يعمل بالكامل في متصفح المستخدم دون أي خادم وسيط يحفظ الرسائل أو المفاتيح).*

---

## 🛠️ Tech Stack | البنية التقنية

- **Frontend Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (Dark Cyber-Defense UI)
- **Graphics & Export:** HTML5 Canvas API (Dynamic PNG Alert Cards)
- **AI Architecture:** Unified Multi-Protocol Client Adapter (Gemini, OpenAI-Compatible, Anthropic)
- **Deployment:** Vercel Edge Network

---

## 🚀 Quick Start (Local Development) | التشغيل المحلي للمطورين

```bash
# 1. Clone the repository
git clone [https://github.com/n89612462-gif/DRAA-AI.git](https://github.com/n89612462-gif/DRAA-AI.git)

# 2. Navigate to project directory
cd DRAA-AI

# 3. Install dependencies
npm install --legacy-peer-deps

# 4. Run development server
npm run dev
