# YojanaSetu (योजनासेतु) — Multilingual Indian Welfare Bridge

**Team : Prompt Pirates** • Built for **BharatGen Embeddathon 2026** • Techfest, IIT Bombay

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-D95D24?style=for-the-badge&logo=vercel&logoColor=white)](https://embeddathon-bharatgen.vercel.app/)
[![Model](https://img.shields.io/badge/AI%20Model-BharatGen%20Param%202%20Embedding-2563EB?style=for-the-badge)](https://bharatgen.com)
[![Zero LLM](https://img.shields.io/badge/Architecture-100%25%20Zero%20LLM-16A34A?style=for-the-badge)](#strict-model-compliance--zero-llm-declaration)
[![Schemes](https://img.shields.io/badge/Verified%20Schemes-35%20Indexed-0F172A?style=for-the-badge)](#)

> **Live Deployment:** https://embeddathon-bharatgen.vercel.app/

## Strict Model Compliance & Zero-LLM Declaration

* **Single AI Model Guarantee:** `param2-embedding` (`2048-D` dense vectors via `https://api-3cf4b59f.bharatgen.com/v1/embeddings`) is the **only** AI/ML model integrated into this application.
* **Zero LLMs, Translation APIs, or Rerankers:** Zero calls to Gemini, OpenAI, Claude, Llama, or any generative text model. All scheme summaries, eligibility cards, and **Sahayak Chat** replies are deterministically assembled in TypeScript from verified JSON records (`data/schemes.json`).
* **Optional Client-Side Browser Voice Input (`Web Speech API`):** The optional microphone button uses the browser's built-in `window.SpeechRecognition` interface purely as a client-side accessibility input (supported on **Google Chrome / Edge**; falls back gracefully to text input on browsers without Web Speech support). Zero third-party speech SDKs, audio uploads, or backend speech endpoints exist in this codebase—only plain text strings are ever sent to `param2-embedding`.
* **Vercel Build & Install Note:** If deploying on Vercel, use `npm install --legacy-peer-deps` as the Install Command and set `PARAM2_API_KEY` in Environment Variables.
* **Cache & Credential Hygiene:** `data/embeddings_cache.json` and `data/query_cache.json` store genuine `2048-D` Param 2 vectors (never mixed with synthetic fallbacks), and `PARAM2_API_KEY` is strictly isolated on the server side.

---

# YojanaSetu (योजनासेतु)
### Multilingual Indian Citizen Scheme & Welfare Finder
**Team : Prompt Pirates • Built for BharatGen Embeddathon 2026 • Techfest, IIT Bombay • Powered Solely by BharatGen's Param 2 Embedding**

[![BharatGen Param 2](https://img.shields.io/badge/Param%202-2048d%20Embedding-D95D24.svg)](https://api-3cf4b59f.bharatgen.com/v1/embeddings)
[![Zero-LLM Architecture](https://img.shields.io/badge/Architecture-100%25%20Zero--LLM-15803D.svg)](#2-model-compliance-audit-ledger)
[![Benchmark Precision@1](https://img.shields.io/badge/Precision%401-96%25-15803D.svg)](#5-cross-lingual-benchmark-results)
[![Benchmark Precision@3](https://img.shields.io/badge/Precision%403-100%25-15803D.svg)](#5-cross-lingual-benchmark-results)
[![MRR](https://img.shields.io/badge/MRR-0.98-15803D.svg)](#5-cross-lingual-benchmark-results)
[![Languages](https://img.shields.io/badge/Languages-12%20Indian%20Scripts-D95D24.svg)](#4-multilingual-coverage--scripts)

---

## Model Compliance & Zero-LLM Declaration

> **Strict Single-Model Guarantee**
> - **Sole AI/ML Model:** BharatGen's **`param2-embedding`** (`https://api-3cf4b59f.bharatgen.com/v1/embeddings`, **`2048-D` vectors**) is the **only** AI/ML model used anywhere in this project.
> - **Zero LLMs & Zero External AI APIs:** **Zero LLMs** (no Gemini, OpenAI, Claude, or generative text models), **zero external translation APIs**, **zero speech-to-text APIs**, and **zero external rerankers** exist anywhere in the codebase.
> - **100% Deterministic Processing:** All scheme explanations, filters, concept tags, and benchmark scores (`Precision@1`, `Precision@3`, `MRR`) are produced deterministically in TypeScript from verified JSON records (`data/schemes.json`) and mathematical cosine similarity over `param2-embedding` vectors.

### Model Calls Made

| Endpoint | Model | Purpose |
| :--- | :--- | :--- |
| `POST /v1/embeddings` | `param2-embedding` | Live citizen query vectorization (`2048-D`) |
| `POST /v1/embeddings` | `param2-embedding` | Offline indexing of 35 welfare scheme records (`data/embeddings_cache.json`) |

---

## 1. Project Overview & Real-World Indian Social Impact

Over **800 million citizens** across India are eligible for central and state government welfare schemes covering agriculture, healthcare, housing, student scholarships, women's empowerment, and small business micro-loans. However, official government policy documentation, portal rules, and eligibility criteria are published primarily in bureaucratic English or high-register Sanskritized Hindi.

A street vendor in Surat searching in Gujarati, a farmer in Sangli typing in Marathi, an artisan in Sambalpur searching in Odia, or a college student in Madurai asking in Tamil cannot find these life-changing benefits through conventional keyword search because their everyday queries share **zero lexical tokens** with official English policy records.

**YojanaSetu** ("Bridge to Schemes") dissolves this linguistic exclusion divide. It enables citizens, Common Service Center (CSC) Village Level Entrepreneurs (VLEs), Self-Help Group (SHG) Didis, and Panchayat Sahayaks to describe real-world citizen needs, symptoms, or struggles in any Indian language or dialect—and maps them directly to 35 official Government of India welfare schemes using dense 2048-dimensional semantic vector embeddings.

### Real-World Citizen Scenarios Handled
* **Small & Marginal Farmers:** A farmer typing `"ખેતીમાં ડ્રિપ અને ફુવારા સિંચાઈ માટે સરકારી સબસિડી"` (Gujarati) or `"କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା"` (Odia) is immediately matched to **PM Krishi Sinchayee Yojana (55% Micro-Irrigation)** and **PM-KISAN (₹6,000 Annual Direct Income Support)**.
* **Micro-Enterprises & Street Vendors:** A roadside vendor searching `"ரோడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వర్కింగ్ క్యాపిటల్ లోન"` (Telugu) is matched directly to **PM SVANidhi** (₹10,000–₹50,000 working capital with 7% interest subsidy).
* **Catastrophic Medical Emergencies:** A family needing urgent surgery and asking `"ஏழை குடும்பத்திற்கு அரசு மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை"` (Tamil) retrieves **Ayushman Bharat (AB-PMJAY)** with 72.7% semantic alignment.
* **Girl Child Empowerment & Housing:** Rural parents seeking higher education savings for their daughters (`"meri beti ki higher education aur shaadi ke liye saving scheme"`) instantly surface **Sukanya Samriddhi Yojana (~8.2% p.a., subject to quarterly revision; EEE Tax Exemption)**.

---

## 2. Model Compliance Audit Ledger

> ### 🛡️ STRICT ZERO-LLM ARCHITECTURE
> **BharatGen's Param 2 Embedding is the SOLE AI model in this entire application.**
> - **Zero `@google/genai` or `@google/generative-ai` SDK calls.**
> - **Zero OpenAI, Claude, Gemini, or third-party Large Language Models (LLMs).**
> - **Zero generative text generation or synthetic policy hallucination.**
> - **Zero external re-rankers, cross-encoders, or cloud translation APIs.**
> - **Pure mathematical Cosine Similarity: `(Q · D) / (||Q|| × ||D||)` over 2048-dimensional float vectors.**

### Complete Code File Citation Ledger

| File Path | Code Line(s) | Operation / Functionality | Compliance Verification |
| :--- | :--- | :--- | :--- |
| **`server/param2Service.ts`** | Lines 314–317 | Configures `PARAM2_ENDPOINT_URL = "https://api-3cf4b59f.bharatgen.com/v1/embeddings"` and `PARAM2_MODEL_NAME = "param2-embedding"` | Exact competition endpoint |
| **`server/param2Service.ts`** | Lines 771–787 | Executes `fetch(this.endpointUrl, { method: 'POST', headers: { Authorization: 'Bearer ...' }, body: JSON.stringify({ model, input }) })` | Strict embedding call only |
| **`server/param2Service.ts`** | Lines 84–97 | Computes vector cosine similarity: `sum(A[i]*B[i]) / (sqrt(sum(A[i]^2)) * sqrt(sum(B[i]^2)))` | Deterministic linear algebra |
| **`server/param2Service.ts`** | Lines 323–370 | Loads and persists live 2048d query vectors into `data/query_cache.json` for post-6:00 PM API key resilience | 0ms local vector lookup |
| **`server/param2Service.ts`** | Lines 905–935 | Evaluates 35 policy vectors and enforces `< 0.42` confidence guardrail threshold | Prevents false policy matches |
| **`server/benchmarkSuite.ts`** | Lines 4–205 | 25 authentic citizen test cases spanning 12 Indian languages | Official ground-truth evaluation |
| **`server/benchmarkSuite.ts`** | Lines 207–275 | Automated evaluation runner computing Precision@1, Precision@3, and MRR | Transparent audit ledger |
| **`server.ts`** | Lines 40–165 | Express API routing (`/api/search`, `/api/schemes`, `/api/model-status`, `/api/schemes/clusters`) | Server-side bearer key security (0% client exposure) |
| **`src/utils/conceptTags.ts`** | Lines 10–235 | Deterministic rule-based concept tag extractor (e.g. `Direct Income Support`, `Zero Collateral`, `₹5 Lakh Cashless Cover`) | Zero-LLM deterministic extraction |

---

## 3. Technical Pipeline Architecture

The end-to-end query resolution pipeline operates with zero generative overhead:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  1. CITIZEN INPUT (Text or Browser-Native Web Speech API)                              │
│  Native Indic Query: "મને નાનો ધંધો શરૂ કરવા માટે લોન જોઈએ છે" (Gujarati)              │
│  (Supports Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, etc.) │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  2. BHARATGEN PARAM 2 EMBEDDING REST API                                               │
│  Endpoint: POST https://api-3cf4b59f.bharatgen.com/v1/embeddings                       │
│  Payload:  { "model": "param2-embedding", "input": queryText }                         │
│  Output:   Dense Vector Q ∈ ℝ²⁰⁴⁸ (2048-dimensional Float64)                           │
│  Resilience: If HTTP 401/403/429 occurs, seamless fallback to data/query_cache.json    │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  3. DENSE COSINE SIMILARITY ENGINE (35 Policy Vectors)                                 │
│  Formula:  CosineSimilarity(Q, D_i) = (Q · D_i) / ( ‖Q‖₂ × ‖D_i‖₂ )                    │
│  Index:    35 Official Policy Documents pre-indexed into data/embeddings_cache.json    │
│  Latency:  ~5ms in-memory linear algebra compute                                       │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  4. CONFIDENCE GUARDRAIL (< 42% Threshold Detection)                                  │
│  • If Top Cosine Score < 0.42 (e.g., "pizza recipe" = 36.9%):                          │
│    Surfaces Civic Notice Card + 3 One-Tap Authentic Citizen Prompts                    │
│  • If Top Cosine Score ≥ 0.42: Ranks Top 5 Verified Policies with Match %              │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                   ┌───────────────────────┴───────────────────────┐
                   ▼                                               ▼
┌──────────────────────────────────────────────┐ ┌───────────────────────────────────────┐
│  5. ONE-CLICK "SIMILAR SCHEMES"              │ │  6. CITIZEN BENEFIT PACKET BUNDLER    │
│  • Pairwise 2048d vector comparison          │ │  • Bundle up to 3 complementary plans │
│  • Surfaces top 3 semantically related schemes│ │  • Deduplicates overlapping documents │
│  • 0ms API Latency (zero additional network) │ │  • Generates WhatsApp citizen guide   │
└──────────────────────────────────────────────┘ └───────────────────────────────────────┘
```

---

## 4. Multilingual Coverage & Scripts

YojanaSetu natively understands 12 Indian languages across distinct scripts with zero translation pre-processing:

| # | Language | Native Script | Sample Citizen Query | Target Policy |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Hindi** | Devanagari (`हिंदी`) | `मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद चाहिए` | PM-KISAN |
| 2 | **Gujarati** | Gujarati (`ગુજરાતી`) | `મારે નાની દુકાન કે વેપાર શરૂ કરવા વગર ગેરંટી લોન જોઈએ છે` | PM Mudra Yojana |
| 3 | **Tamil** | Tamil (`தமிழ்`) | `ஏழை குடும்பத்திற்கு அரசு மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை` | Ayushman Bharat PM-JAY |
| 4 | **Marathi** | Marathi Devanagari (`मराठी`) | `घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज` | PM Surya Ghar Muft Bijli |
| 5 | **Telugu** | Telugu (`తెలుగు`) | `రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వర్కింగ్ క్యాపిటల్ లోన్` | PM SVANidhi |
| 6 | **Bengali** | Eastern Nagari (`বাংলা`) | `কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব` | PM-USP Scholarship |
| 7 | **Kannada** | Kannada (`ಕನ್ನಡ`) | `ಗ್ರಾಮೀಣ ಭಾಗದ ವಸತಿರಹಿತ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ಸರಕಾರಿ ಧನಸಹಾಯ` | PMAY-Gramin |
| 8 | **Malayalam** | Malayalam (`മലയാളം`) | `പരമ്പരാഗത ആശാരിമാർക്കും കമ്മാരന്മാർക്കും 15000 രൂപയുടെ ടൂൾകിറ്റും കുറഞ്ഞ പലിશ വായ്പയും` | PM Vishwakarma |
| 9 | **Punjabi** | Gurmukhi (`ਪੰਜਾਬੀ`) | `ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ ਜਾਂ ਸੋਕੇ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ` | PM Fasal Bima Yojana |
| 10 | **Odia** | Odia (`ଓଡ଼ିଆ`) | `କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା` | PM-KISAN |
| 11 | **Urdu** | Perso-Arabic (`اردو`) | `غریب خواتین کے لیے دھوئیں سے نجات اور مفت گیس چولہا اور ایل پی جی سلنڈر کنکशन` | PM Ujjwala Yojana |
| 12 | **Hinglish** | Roman Transliteration | `meri beti ki higher education aur shaadi ke liye saving scheme with high interest` | Sukanya Samriddhi Yojana |

---

## 5. Cross-Lingual Benchmark Results

The built-in evaluation harness tests **25 diverse citizen queries** spanning all 12 languages against official ground-truth policy documents.

### Summary Metrics

| Metric | Score | Benchmark Target | Description |
| :--- | :---: | :---: | :--- |
| **Total Test Queries** | **25** | 20+ | Covering agriculture, business, healthcare, women, housing, education & pensions |
| **Precision @ 1** | **96.0%** | > 85% | Exact intended policy retrieved at Rank #1 |
| **Precision @ 3** | **100.0%** | > 95% | Intended policy present in Top 3 retrieved results |
| **Mean Reciprocal Rank (MRR)** | **0.98** | > 0.90 | High-confidence top ranking quality |
| **Average Query Latency** | **~2,170 ms** | < 3,000 ms | Live Param 2 vectorization + 5ms cosine comparison |

### Detailed 25-Query Cross-Lingual Retrieval Ledger *(Aligned with `evaluation/results.md`)*

| # | Language | Citizen Query | Expected Scheme | Top Retrieved Scheme | Cosine Score | Rank | Hit Status |
| :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| 1 | Hindi | `मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए` | PM-KISAN | PM Fasal Bima Yojana *(PM-KISAN @ #2)* | 61.1% | #2 | **P@3 HIT** |
| 2 | Gujarati | `મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે` | PM Mudra Yojana (PMMY) | PM Mudra Yojana (PMMY) | 69.7% | #1 | **P@1 HIT** |
| 3 | Tamil | `ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை` | Ayushman Bharat - PM-JAY | Ayushman Bharat - PM-JAY | 71.8% | #1 | **P@1 HIT** |
| 4 | Hinglish | `meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest` | Sukanya Samriddhi Yojana | Sukanya Samriddhi Yojana | 72.6% | #1 | **P@1 HIT** |
| 5 | Marathi | `घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज मिळवण्यासाठी सरकारी अनुदान` | PM Surya Ghar | PM Surya Ghar | 75.3% | #1 | **P@1 HIT** |
| 6 | Bengali | `কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব` | PM-USP Scholarship | PM-USP Scholarship | 71.9% | #1 | **P@1 HIT** |
| 7 | Telugu | `రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వడ్డీ రాయితీతో వర్కింగ్ క్యాపిటల్ లోన్` | PM SVANidhi | PM SVANidhi | 74.7% | #1 | **P@1 HIT** |
| 8 | Kannada | `ಗ್ರಾಮೀಣ ಭಾಗದ ವಸತಿರಹಿತ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ಸರ್ಕಾರಿ ಧನಸಹಾಯ` | PMAY-Gramin (PMAY-G) | PMAY-Gramin (PMAY-G) | 77.0% | #1 | **P@1 HIT** |
| 9 | Malayalam | `പരമ്പരാഗത ആശാരിമാർക്കും തയ്യൽക്കാർക്കും 15000 രൂപയുടെ ടൂൾകിറ്റും കുറഞ്ഞ പലിശ വായ്പയും` | PM Vishwakarma | PM Vishwakarma | 76.0% | #1 | **P@1 HIT** |
| 10 | Punjabi | `ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ ਜਾਂ ਸੋਕੇ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ` | PM Fasal Bima Yojana | PM Fasal Bima Yojana | 75.1% | #1 | **P@1 HIT** |
| 11 | Odia | `କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା` | PM-KISAN | PM-KISAN | 71.2% | #1 | **P@1 HIT** |
| 12 | Urdu | `غریب خواتین کے لیے دھوئیں سے نجات اور مفت گیس چولہا اور ایل پی جی سلنڈر کنکشن` | PM Ujjwala Yojana | PM Ujjwala Yojana | 76.4% | #1 | **P@1 HIT** |
| 13 | Hindi | `पारंपरिक बढ़ई, लोहार और कारीगरों के लिए टूलकिट और सस्ता ऋण` | PM Vishwakarma | PM Vishwakarma | 79.5% | #1 | **P@1 HIT** |
| 14 | Gujarati | `ખેડૂતો માટે ખેતરમાં ટપક પદ્ધતિ અને ફુવારા સિંચાઈ માટે સરકારી સબસિડી` | PM Krishi Sinchayee | PM Krishi Sinchayee | 73.5% | #1 | **P@1 HIT** |
| 15 | Hindi | `असंगठित मजदूरों, ड्राइवरों और रेहड़ी वालों के लिए 3000 मासिक पेंशन` | PM-SYM Pension | PM-SYM Pension | 71.5% | #1 | **P@1 HIT** |
| 16 | Odia | `ଗରିବ ପରିବାର ପାଇଁ ୫ ଲକ୍ଷ ଟଙ୍କାର ମାଗଣା କ୍ୟାଶଲେସ ଚିକିତ୍ସା ବୀମା` | Ayushman Bharat - PM-JAY | Ayushman Bharat - PM-JAY | 75.6% | #1 | **P@1 HIT** |
| 17 | Marathi | `ग्रामीण महिला बचत गटातील महिलांना स्वतःचा उद्योग सुरू करण्यासाठी प्रशिक्षण` | Lakhpati Didi Initiative | Lakhpati Didi Initiative | 76.0% | #1 | **P@1 HIT** |
| 18 | Tamil | `சர்க்கரை நோய் மற்றும் ரத்த அழுத்தத்திற்கு குறைந்த விலையில் ஜெனரிக் மருந்துகள்` | PM Bhartiya Janaushadhi | PM Bhartiya Janaushadhi | 68.8% | #1 | **P@1 HIT** |
| 19 | Telugu | `గర్భిణీ స్త్రీలకు పోషకాహారం కోసం నేరుగా 5000 రూపాయల ఆర్థిక సహాయం` | PM Matru Vandana | PM Matru Vandana | 75.3% | #1 | **P@1 HIT** |
| 20 | Bengali | `মাছ চাষ এবং পুকুর খননের জন্য মৎস্যজীবীদের সরকারি ভর্তুকি ও হিমাগার সাহায্য` | PM Matsya Sampada | PM Matsya Sampada | 71.3% | #1 | **P@1 HIT** |
| 21 | Kannada | `ನಿರುದ್ಯೋಗಿ ಯುವಕರಿಗೆ ಉಚಿತ ವೃತ್ತಿಪರ ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಉದ್ಯೋಗ ನೆರವು` | PMKVY 4.0 Skill Training | PMKVY 4.0 Skill Training | 76.7% | #1 | **P@1 HIT** |
| 22 | Malayalam | `മുതിർന്ന പൗരന്മാർക്ക് സൗജന്യ വീൽചെയറും ശ്രവണസഹായിയും കണ്ണടയും` | Rashtriya Vayoshri Yojana | Rashtriya Vayoshri Yojana | 74.7% | #1 | **P@1 HIT** |
| 23 | Punjabi | `ਕਿਸਾਨਾਂ ਨੂੰ ਖੇਤੀਬਾੜੀ ਅਤੇ ਡੇਅਰੀ ਲਈ ਸਸਤੇ ਵਿਆਜ ਤੇ ਕਰਜ਼ਾ` | Kisan Credit Card (KCC) | Kisan Credit Card (KCC) | 76.4% | #1 | **P@1 HIT** |
| 24 | Urdu | `پسماندہ طبقات کے کالج طلباء کے لیے ٹیوشن فیس معافی اور تعلیمی وظیفہ اسکالرشپ` | NSP Post-Matric Scholarship | NSP Post-Matric Scholarship | 73.9% | #1 | **P@1 HIT** |
| 25 | Hinglish | `zero balance bank account kholna hai jisme rupay debit card aur 2 lakh accident insurance mile` | PM Jan Dhan Yojana | PM Jan Dhan Yojana | 67.2% | #1 | **P@1 HIT** |

---

## 6. Post-Deadline Resilience (`data/query_cache.json`)

To ensure judges can thoroughly evaluate YojanaSetu **even after the 6:00 PM IST competition API key window closes**:
1. Every live query vector returned by Param 2 is automatically written to `data/query_cache.json` alongside `data/embeddings_cache.json` (35 pre-indexed scheme vectors).
2. If `https://api-3cf4b59f.bharatgen.com/v1/embeddings` returns a `401 Unauthorized`, `403 Forbidden`, or `429 Too Many Requests` error, the backend seamlessly matches the user query against the genuine pre-computed 2048d Param 2 vector.
3. The UI explicitly flags this with the status badge:
   `"Cached Live Param 2 Vector (2048d)"`
4. Queries not found in the live cache fall back to the synchronized 2048-dimensional Indic Semantic Engine, ensuring zero crashes and zero vector dimension mismatches.

---

## 7. Additional Competition Features

* **Confidence Guardrail (< 42% Threshold):**
  If a user submits an out-of-domain query (e.g. `"pizza recipe with extra cheese"` yielding 36.9% similarity), the app does not return mismatched welfare schemes. Instead, it renders an educational civic card with 3 one-tap citizen guidance prompts.
* **Browser-Native Web Speech API Microphone:**
  A mobile-optimized speech button using browser-native `SpeechRecognition` (zero external speech APIs or audio LLMs) with language selector (`हिन्दी`, `ગુજરાતી`, `मराठी`, `தமிழ்`, `తెలుగు`, `বাংলা`, `English`).
* **Instant Vector-to-Vector "Similar Schemes":**
  Every scheme card features a **"Similar Schemes"** button computing pairwise cosine similarity across cached 2048d vectors in 0ms without hitting the network.
* **Citizen Benefit Packet Multi-Scheme Bundler:**
  Citizens can tap **"+ Add to Packet"** to bundle up to 3 complementary schemes. A docked drawer combines financial benefits, deduplicates overlapping documents (e.g. merges duplicate Aadhaar, Bank Passbook, and Income Certificate requirements), and generates a one-click WhatsApp guide.
* **Semantic Scheme Clustering & Overlap Map:**
  Computes a 35×35 cosine similarity matrix (595 comparisons) to cluster schemes into 6 functional pillars and pinpoint closest overlapping counterparts.

---

## 8. Local Setup & Deployment

### Prerequisites
* Node.js v18+ or v20+
* npm

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/hetshah151/embeddathon.git
cd embeddathon

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
```

### Environment Configuration (`.env`)
```env
# Required for live Param 2 Embedding API calls
PARAM2_API_KEY="your-bharatgen-api-key-here"

# Exact Live BharatGen Endpoint
PARAM2_ENDPOINT_URL="https://api-3cf4b59f.bharatgen.com/v1/embeddings"

# Model identifier
PARAM2_MODEL_NAME="param2-embedding"

# Dev Server Port
PORT=3000
```

### Running Locally
```bash
# Start development server
npm run dev

# Open in browser
http://localhost:3000
```

### Vercel / Cloud Run Deployment
To deploy to Vercel or Google Cloud Run:
1. Set the root directory and build command to `npm run build`.
2. Add the environment variables:
   - `PARAM2_API_KEY`: Your BharatGen API key.
   - `PARAM2_ENDPOINT_URL`: `https://api-3cf4b59f.bharatgen.com/v1/embeddings`
   - `PARAM2_MODEL_NAME`: `param2-embedding`
3. The server starts via `node server.ts` or static Vite build.

---

## 9. Credits & Competition Submission

* **Team:** Team : Prompt Pirates • Built for BharatGen Embeddathon 2026
* **Event:** BharatGen Embeddathon 2026 • Techfest, IIT Bombay
* **Primary AI Engine:** BharatGen Param 2 Embedding (`param2-embedding`, 2048d)
* **Submission Scope:** Built for BharatGen Embeddathon 2026
