# YojanaSetu (योजनासेतु) — Multilingual Indian Citizen Scheme & Welfare Finder

**Team : Prompt Pirates** • **Built for BharatGen Embeddathon 2026** (Techfest, IIT Bombay) • Powered Solely by **BharatGen `param2-embedding`**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-D95D24?style=for-the-badge&logo=vercel&logoColor=white)](https://embeddathon-bharatgen.vercel.app/)
[![Model](https://img.shields.io/badge/AI%20Model-BharatGen%20param2--embedding-2563EB?style=for-the-badge)](https://api-3cf4b59f.bharatgen.com/v1/embeddings)
[![Zero LLM](https://img.shields.io/badge/Architecture-100%25%20Zero%20LLM-16A34A?style=for-the-badge)](#model-compliance--zero-llm-declaration)
[![Precision@1](https://img.shields.io/badge/Precision%401-96.0%25-15803D?style=for-the-badge)](#5-cross-lingual-benchmark-results)
[![Precision@3](https://img.shields.io/badge/Precision%403-100.0%25-15803D?style=for-the-badge)](#5-cross-lingual-benchmark-results)
[![MRR](https://img.shields.io/badge/MRR-0.98-15803D?style=for-the-badge)](#5-cross-lingual-benchmark-results)
[![Languages](https://img.shields.io/badge/Text%20Retrieval-11%20Indic%20%2B%20Hinglish-D95D24?style=for-the-badge)](#4-multilingual-coverage--scripts)

> **Live Deployment:** https://embeddathon-bharatgen.vercel.app/

---

## Model Compliance & Zero-LLM Declaration

* **Single AI Model Guarantee:** BharatGen's **`param2-embedding`** (`2048-D` dense vectors via `https://api-3cf4b59f.bharatgen.com/v1/embeddings`) is the **only** AI/ML model integrated into this application.
* **Zero LLMs, Translation APIs, or Rerankers:** Zero calls to Gemini, OpenAI, Claude, Llama, or any generative text model, external translation service, or neural reranker. All scheme summaries, concept tags, eligibility cards, benchmark metrics (`Precision@1`, `Precision@3`, `MRR`), and **Sahayak Chat** replies are deterministically assembled in TypeScript from verified JSON records (`data/schemes.json`) and cosine similarity math.
* **Optional Client-Side Voice Input (`Web Speech API`):** The optional microphone button uses the **browser's built-in Web Speech API** (`window.SpeechRecognition` / `webkitSpeechRecognition`) purely for client-side dictation—zero downloadable AI model weights, audio uploads, backend speech endpoints, or external speech API keys are bundled. Supported voice recognition languages depend entirely on the user's browser; only plain text queries are ever sent to `param2-embedding`.
* **Cache & Credential Hygiene:** `data/embeddings_cache.json` and `data/query_cache.json` store genuine `2048-D` `param2-embedding` vectors only (zero synthetic fallback vectors), and `PARAM2_API_KEY` stays strictly on the server side.

### Model Calls Made

| Endpoint | Model | Purpose | Execution / Reproduction |
| :--- | :--- | :--- | :--- |
| `POST /v1/embeddings` | `param2-embedding` | Live citizen query vectorization (`2048-D`) | Triggered per uncached search on `POST /api/search` |
| `POST /v1/embeddings` | `param2-embedding` | Offline scheme indexing of 35 welfare schemes (`data/embeddings_cache.json`) | Runs via `POST /api/reindex` when `PARAM2_API_KEY` is configured |
| `POST /v1/embeddings` | `param2-embedding` | Persistent query vector caching (`data/query_cache.json`) | Automatically caches live `param2-embedding` responses for offline resilience |
| `POST /v1/embeddings` | `param2-embedding` | Cross-lingual 25-query benchmark execution (`evaluation/results.md`) | Reproduce via UI **Audit & Benchmark** tab or `curl -s -X POST http://localhost:3000/api/benchmark/run` *(no separate npm script in `package.json`)* |

---

## 1. Project Overview & Real-World Indian Social Impact

Over **800 million citizens** across India are eligible for central and state government welfare schemes covering agriculture, healthcare, housing, student scholarships, women's empowerment, and small business micro-loans. However, official government policy documentation, portal rules, and eligibility criteria are published primarily in bureaucratic English or high-register Sanskritized Hindi.

A street vendor in Surat searching in Gujarati, a farmer in Sangli typing in Marathi, an artisan in Sambalpur searching in Odia, or a college student in Madurai asking in Tamil cannot find these life-changing benefits through conventional keyword search because their everyday queries share **zero lexical tokens** with official English policy records.

**YojanaSetu** ("Bridge to Schemes") dissolves this linguistic exclusion divide. It enables citizens, Common Service Center (CSC) Village Level Entrepreneurs (VLEs), Self-Help Group (SHG) Didis, and Panchayat Sahayaks to describe real-world citizen needs, symptoms, or struggles in everyday regional language—and maps them directly to 35 official Government of India welfare schemes using dense 2048-dimensional `param2-embedding` vectors.

### Real-World Citizen Scenarios Handled
* **Small & Marginal Farmers:** A farmer typing `"ખેતીમાં ડ્રિપ અને ફુવારા સિંચાઈ માટે સરકારી સબસિડી"` (Gujarati) or `"କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା"` (Odia) is immediately matched to **PM Krishi Sinchayee Yojana (55% Micro-Irrigation)** and **PM-KISAN (₹6,000 Annual Direct Income Support)**.
* **Micro-Enterprises & Street Vendors:** A roadside vendor searching `"రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వర్కింగ్ క్యాపిటల్ లోన్"` (Telugu) is matched directly to **PM SVANidhi** (₹10,000–₹50,000 working capital with 7% interest subsidy).
* **Catastrophic Medical Emergencies:** A family needing urgent surgery and asking `"ஏழை குடும்பத்திற்கு அரசு மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை"` (Tamil) retrieves **Ayushman Bharat (AB-PMJAY)** cleanly across scripts.
* **Girl Child Empowerment & Housing:** Parents seeking higher education savings for their daughters (`"meri beti ki higher education aur shaadi ke liye saving scheme"`) surface **Sukanya Samriddhi Yojana (~8.2% p.a., subject to quarterly revision; EEE Tax Exemption)**.

---

## 2. Model Compliance Audit Ledger

> ### 🛡️ STRICT ZERO-LLM ARCHITECTURE
> **BharatGen's `param2-embedding` is the SOLE AI model in this entire application.**
> - **Zero `@google/genai` or `@google/generative-ai` SDK calls.**
> - **Zero OpenAI, Claude, Gemini, or third-party Large Language Models (LLMs).**
> - **Zero generative text generation or synthetic policy hallucination.**
> - **Zero external re-rankers, cross-encoders, or cloud translation APIs.**
> - **Pure mathematical Cosine Similarity: `(Q · D) / (||Q|| × ||D||)` over 2048-dimensional float vectors.**

### Complete Code File Audit Ledger

| File Path | Operation / Functionality | Compliance Verification |
| :--- | :--- | :--- |
| **`server/param2Service.ts`** | Configures `https://api-3cf4b59f.bharatgen.com/v1/embeddings` with model `"param2-embedding"` and `fetch(...)` POST embedding requests | Strict embedding call only |
| **`server/param2Service.ts`** | Computes vector cosine similarity: `sum(A[i]*B[i]) / (sqrt(sum(A[i]^2)) * sqrt(sum(B[i]^2)))` | Deterministic linear algebra |
| **`server/param2Service.ts`** | Loads and persists live 2048d vectors in `data/embeddings_cache.json` & `data/query_cache.json` for post-deadline resilience | Real `param2-embedding` vectors only |
| **`server/param2Service.ts`** | Evaluates 35 policy vectors and enforces `< 0.42` confidence guardrail threshold | Prevents false policy matches |
| **`server/benchmarkSuite.ts`** | Runs 25 citizen test queries spanning **11 Indian languages + Romanized Hinglish** and computes `Precision@1`, `Precision@3`, and `MRR` | Official ground-truth evaluation |
| **`server.ts`** | Express API routing (`/api/search`, `/api/schemes`, `/api/model-status`, `/api/benchmark/run`, `/api/schemes/clusters`) | Server-side bearer key isolation |
| **`src/utils/conceptTags.ts`** | Deterministic rule-based concept tag extractor (e.g. `Direct Income Support`, `Zero Collateral`, `₹5 Lakh Cashless Cover`) | Zero-LLM deterministic extraction |

---

## 3. Technical Pipeline Architecture

The end-to-end query resolution pipeline operates with zero generative overhead:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  1. CITIZEN INPUT (Text across 11 Indian languages + Hinglish, or Browser Web Speech) │
│  Native Indic Query: "મારે નાની દુકાન કે વેપાર શરૂ કરવા લોન જોઈએ છે" (Gujarati)         │
│  (Voice input uses the browser's built-in Web Speech API; language support varies)     │
└──────────────────────────────────────────┬─────────────────────────────────────────────┘
                                           │
                                           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│  2. BHARATGEN PARAM 2 EMBEDDING REST API                                               │
│  Endpoint: POST https://api-3cf4b59f.bharatgen.com/v1/embeddings                       │
│  Payload:  { "model": "param2-embedding", "input": queryText }                         │
│  Output:   Dense Vector Q ∈ ℝ²⁰⁴⁸ (2048-dimensional Float64)                           │
│  Resilience: On 401/403/429/offline, checks data/query_cache.json; if uncached,        │
│              shows honest offline notice without synthesizing fake vectors              │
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
│    Surfaces Civic Notice Card + Category Reset / 3 One-Tap Citizen Guidance Prompts    │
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

**Text retrieval** in YojanaSetu is tested across **11 Indian languages + Romanized Hinglish** spanning distinct scripts with zero translation pre-processing *(while optional browser microphone voice input depends on the user's browser Web Speech API support)*:

| # | Language | Native Script | Sample Citizen Query | Target Policy |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Hindi** | Devanagari (`हिंदी`) | `मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए` | PM-KISAN / PMFBY |
| 2 | **Gujarati** | Gujarati (`ગુજરાતી`) | `મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે` | PM Mudra Yojana |
| 3 | **Tamil** | Tamil (`தமிழ்`) | `ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை` | Ayushman Bharat PM-JAY |
| 4 | **Marathi** | Marathi Devanagari (`मराठी`) | `घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज मिळवण्यासाठी सरकारी अनुदान` | PM Surya Ghar Muft Bijli |
| 5 | **Telugu** | Telugu (`తెలుగు`) | `రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వడ్డీ రాయితీతో వర్కింగ్ క్యాపిటల్ లోన్` | PM SVANidhi |
| 6 | **Bengali** | Eastern Nagari (`বাংলা`) | `কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব` | PM-USP Scholarship |
| 7 | **Kannada** | Kannada (`ಕನ್ನಡ`) | `ಗ್ರಾಮೀಣ ಭಾಗದ ವಸತಿರಹಿತ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ನೇರ ಸರಕಾರಿ ಧನಸಹಾಯ` | PMAY-Gramin |
| 8 | **Malayalam** | Malayalam (`മലയാളം`) | `പരമ്പരാഗത ആശാരിമാർക്കും കമ്മാരന്മാർക്കും 15000 രൂപയുടെ ടൂൾകിറ്റും കുറഞ്ഞ പലിശ വായ്പയും` | PM Vishwakarma |
| 9 | **Punjabi** | Gurmukhi (`ਪੰਜਾਬੀ`) | `ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ, ਸੋਕਾ ਜਾਂ ਬੇਮੌਸਮੀ ਮੀਂਹ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ` | PM Fasal Bima Yojana |
| 10 | **Odia** | Odia (`ଓଡ଼ିଆ`) | `କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା` | PM-KISAN |
| 11 | **Urdu** | Perso-Arabic (`اردو`) | `غریب خواتین کے لیے دھوئیں سے نجات اور مفت گیس چولہا اور ایل پی جی سلنڈر کنکشن` | PM Ujjwala Yojana |
| 12 | **Hinglish** | Roman Transliteration | `meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest` | Sukanya Samriddhi Yojana |

> *Note: Semantic search is tested across all 11 Indian languages + Romanized Hinglish above. The per-card EN | Regional static summary toggle currently includes native-script text for **Hindi (hi), Gujarati (gu), and Tamil (ta)** on flagship schemes, with other languages safely displaying official English.*

---

## 5. Cross-Lingual Benchmark Results

The built-in evaluation harness tests **25 diverse citizen queries** spanning **11 Indian languages + Romanized Hinglish** against official ground-truth policy documents (`evaluation/test_queries.json`).

### Summary Metrics

| Metric | Score | Benchmark Target | Description |
| :--- | :---: | :---: | :--- |
| **Total Test Queries** | **25** | 20+ | Covering agriculture, business, healthcare, women, housing, education & pensions |
| **Precision @ 1** | **96.0%** | > 85% | Exact intended policy retrieved at Rank #1 (`24/25`) |
| **Precision @ 3** | **100.0%** | > 95% | Intended policy present in Top 3 retrieved results (`25/25`) |
| **Mean Reciprocal Rank (MRR)** | **0.98** | > 0.90 | High-confidence top ranking quality |
| **Average Query Latency** | **~2,170 ms** | < 3,000 ms | Live `param2-embedding` vectorization + ~5ms cosine comparison |

### Detailed 25-Query Cross-Lingual Retrieval Ledger *(Aligned with `evaluation/results.md`)*

| # | Language | Citizen Query | Expected Scheme | Top Retrieved Scheme | Cosine Score | Rank | Hit Status |
| :-: | :--- | :--- | :--- | :--- | :---: | :-: | :-: |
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

To ensure judges can thoroughly evaluate YojanaSetu **even after the competition API key window closes**:
1. Every live query vector returned by `param2-embedding` is automatically written to `data/query_cache.json` alongside `data/embeddings_cache.json` (35 pre-indexed scheme vectors).
2. If `https://api-3cf4b59f.bharatgen.com/v1/embeddings` returns a `401 Unauthorized`, `403 Forbidden`, or `429 Too Many Requests` error, or when no live `PARAM2_API_KEY` is configured, the backend matches the user query against its genuine pre-computed 2048d `param2-embedding` vector in `data/query_cache.json`.
3. The UI explicitly flags cached live lookups with the status badge:
   `"Cached Live Param 2 Vector (2048d)"`
4. Queries not found in the live cache return an honest UI notice: 'Live Param 2 API unavailable — try one of the pre-cached example queries below.' Zero synthetic vectors or fake scores are ever generated.

---

## 7. Additional Competition Features

* **Confidence Guardrail (< 42% Threshold):**
  If a user submits an out-of-domain query (e.g. `"pizza recipe with extra cheese"` scoring `~36.9%`), the app does not return mismatched welfare schemes. Instead, it renders an educational civic notice card with 3 one-tap citizen guidance prompts (and an inline category reset button when a non-`"All"` category filter is active).
* **Optional Browser-Native Web Speech API Microphone:**
  A client-side microphone button powered by the browser's built-in Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)—zero downloadable AI model weights, audio uploads, or external speech APIs; supported dictation languages depend on the user's browser (Chrome/Edge recommended, with clean text fallback elsewhere).
* **Instant Vector-to-Vector "Similar Schemes":**
  Every scheme card features a **"Similar Schemes"** button computing pairwise cosine similarity across cached 2048d `param2-embedding` vectors in ~0ms without hitting the network.
* **Citizen Benefit Packet Multi-Scheme Bundler:**
  Citizens can tap **"+ Add to Packet"** to bundle up to 3 complementary schemes. A docked drawer combines financial benefits, deduplicates overlapping documents (e.g. merges duplicate Aadhaar, Bank Passbook, and Income Certificate requirements), and generates a one-click WhatsApp citizen guide.
* **Semantic Scheme Clustering & Overlap Map:**
  Computes a 35×35 cosine similarity matrix (595 comparisons) to cluster schemes into 6 functional pillars and pinpoint closest overlapping counterparts.

---

## 8. Local Setup & Deployment

### Prerequisites
* Node.js v20+ (Node.js v22 recommended; production starts via `npm start`)
* npm

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/hetshah151/Embeddathon_Hackathon.git
cd Embeddathon_Hackathon

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
```

### Environment Configuration (`.env`)
```env
# Optional locally for live queries (offline evaluation works via data/query_cache.json)
PARAM2_API_KEY="your-bharatgen-api-key-here"

# Exact Live BharatGen Embedding Endpoint
PARAM2_API_URL="https://api-3cf4b59f.bharatgen.com/v1/embeddings"
PARAM2_ENDPOINT_URL="https://api-3cf4b59f.bharatgen.com/v1/embeddings"

# Model identifier
PARAM2_MODEL_NAME="param2-embedding"
```

> **Server Port Note:** `server.ts` binds to a fixed port **`3000`** (`0.0.0.0:3000`) and does **not** read `process.env.PORT`.

### Running Locally & Reproducing Benchmarks
```bash
# Start development server (runs `tsx server.ts`)
npm run dev

# Open in browser
http://localhost:3000

# Reproduce the 25-query cross-lingual benchmark (once server is running)
curl -s -X POST http://localhost:3000/api/benchmark/run
```

### Production Build & Deployment
```bash
# 1. Build Vite frontend bundle (`vite build`)
npm run build

# 2. Start production server (`npm start` per package.json)
NODE_ENV=production npm start
# Or directly via tsx:
NODE_ENV=production npx tsx server.ts
```

For Vercel serverless deployments, configure `PARAM2_API_KEY` in Environment Variables (use `npm install --legacy-peer-deps` if needed) with Build Command `npm run build`.

---

## 9. Credits & Competition Submission

* **Team:** Team : Prompt Pirates
* **Submission:** Built for BharatGen Embeddathon 2026 (Techfest, IIT Bombay)
* **Sole Embedding Engine:** BharatGen Param 2 (`param2-embedding`, 2048d)
* **Official Welfare Data Attribution:** Curated from public Government of India scheme portals (`pmkisan.gov.in`, `mudra.org.in`, `pmjay.gov.in`, `pmayg.nic.in`, `pmsuryaghar.gov.in`, `scholarships.gov.in`, `myscheme.gov.in`).
