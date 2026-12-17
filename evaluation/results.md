# YojanaSetu — Cross-Lingual Retrieval Evaluation Results

**Team : Prompt Pirates** • **BharatGen Embeddathon 2026** (Techfest, IIT Bombay)  
**Model Under Evaluation:** BharatGen `param2-embedding` (`2048-D` dense vectors via `https://api-3cf4b59f.bharatgen.com/v1/embeddings`)  
**Corpus:** 35 Verified Government of India Welfare Schemes (`data/schemes.json`)  
**Benchmark Dataset:** 25 Citizen Queries across 12 Indian Languages (`evaluation/test_queries.json`)

---

## 1. Summary Metrics (Param 2 Embedding vs. Keyword Baseline)

Because official Government of India policy records are authored in English (`data/schemes.json`), naive lexical keyword matching fails whenever citizens type queries in native regional scripts (Hindi, Gujarati, Tamil, Marathi, Telugu, Bengali, Kannada, Malayalam, Punjabi, Odia, Urdu) or Romanized Hinglish.

| Retrieval Method | Precision@1 | Precision@3 | Mean Reciprocal Rank (MRR) | Avg Query Latency |
| :--- | :---: | :---: | :---: | :---: |
| **Lexical Keyword Baseline** *(exact token overlap across scheme JSON)* | **32.0%** *(8/25)* | **40.0%** *(10/25)* | **0.36** | `< 1 ms` |
| **BharatGen Param 2 Embedding** *(2048-D Cosine Similarity)* | **96.0%** *(24/25)* | **100.0%** *(25/25)* | **0.98** | `~2,170 ms` *(live API)* / `~1 ms` *(cached)* |
| **Relative Improvement** | **+64.0 pts** *(3.0×)* | **+60.0 pts** *(2.5×)* | **+0.62** *(2.7×)* | Real-time interactive |

> **Baseline Failure Analysis:** Of the 10/25 queries where naive keyword overlap found any token match in the top 3, 8 were driven purely by shared Arabic numerals (`15000`, `300`, `55`, `5000`, `60`) or English loanwords inside Hinglish queries (`bm-4`, `bm-25`). Pure Indic-script queries with non-numeric phrasing (e.g., Tamil hospital care, Bengali scholarship, Kannada housing, Punjabi crop insurance, Odia farming aid, Urdu LPG stove) scored **0 token overlap** under lexical search, whereas **Param 2 Embedding** retrieved the exact target policy at **Rank #1** across **100% of those scripts**.

---

## 2. Per-Query Benchmark Ledger (25 Queries • 12 Languages)

| # | ID | Language | Expected Scheme | Top Retrieved (Param 2) | Cosine Score | Rank | Status |
| :-: | :--- | :--- | :--- | :--- | :---: | :-: | :---: |
| 1 | `bm-1` | Hindi (`हिंदी`) | PM-KISAN | PM Fasal Bima Yojana *(PM-KISAN @ #2)* | 61.1% | #2 | **P@3 HIT** |
| 2 | `bm-2` | Gujarati (`ગુજરાતી`) | PM Mudra Yojana (PMMY) | PM Mudra Yojana (PMMY) | 69.7% | #1 | **P@1 HIT** |
| 3 | `bm-3` | Tamil (`தமிழ்`) | Ayushman Bharat - PM-JAY | Ayushman Bharat - PM-JAY | 71.8% | #1 | **P@1 HIT** |
| 4 | `bm-4` | Hinglish (Roman) | Sukanya Samriddhi Yojana | Sukanya Samriddhi Yojana | 72.6% | #1 | **P@1 HIT** |
| 5 | `bm-5` | Marathi (`मराठी`) | PM Surya Ghar | PM Surya Ghar | 75.3% | #1 | **P@1 HIT** |
| 6 | `bm-6` | Bengali (`বাংলা`) | PM-USP Scholarship | PM-USP Scholarship | 71.9% | #1 | **P@1 HIT** |
| 7 | `bm-7` | Telugu (`తెలుగు`) | PM SVANidhi | PM SVANidhi | 74.7% | #1 | **P@1 HIT** |
| 8 | `bm-8` | Kannada (`ಕನ್ನಡ`) | PMAY-Gramin (PMAY-G) | PMAY-Gramin (PMAY-G) | 77.0% | #1 | **P@1 HIT** |
| 9 | `bm-9` | Malayalam (`മലയാളം`) | PM Vishwakarma | PM Vishwakarma | 76.0% | #1 | **P@1 HIT** |
| 10 | `bm-10` | Punjabi (`ਪੰਜਾਬੀ`) | PM Fasal Bima Yojana | PM Fasal Bima Yojana | 75.1% | #1 | **P@1 HIT** |
| 11 | `bm-11` | Odia (`ଓଡ଼ିଆ`) | PM-KISAN | PM-KISAN | 71.2% | #1 | **P@1 HIT** |
| 12 | `bm-12` | Urdu (`اردو`) | PM Ujjwala Yojana | PM Ujjwala Yojana | 76.4% | #1 | **P@1 HIT** |
| 13 | `bm-13` | Hindi (`हिंदी`) | PM Vishwakarma | PM Vishwakarma | 79.5% | #1 | **P@1 HIT** |
| 14 | `bm-14` | Gujarati (`ગુજરાતી`) | PM Krishi Sinchayee | PM Krishi Sinchayee | 73.5% | #1 | **P@1 HIT** |
| 15 | `bm-15` | Hindi (`हिंदी`) | PM-SYM Pension | PM-SYM Pension | 71.5% | #1 | **P@1 HIT** |
| 16 | `bm-16` | Odia (`ଓଡ଼ିଆ`) | Ayushman Bharat - PM-JAY | Ayushman Bharat - PM-JAY | 75.6% | #1 | **P@1 HIT** |
| 17 | `bm-17` | Marathi (`मराठी`) | Lakhpati Didi Initiative | Lakhpati Didi Initiative | 76.0% | #1 | **P@1 HIT** |
| 18 | `bm-18` | Tamil (`தமிழ்`) | PM Bhartiya Janaushadhi | PM Bhartiya Janaushadhi | 68.8% | #1 | **P@1 HIT** |
| 19 | `bm-19` | Telugu (`తెలుగు`) | PM Matru Vandana | PM Matru Vandana | 75.3% | #1 | **P@1 HIT** |
| 20 | `bm-20` | Bengali (`বাংলা`) | PM Matsya Sampada | PM Matsya Sampada | 71.3% | #1 | **P@1 HIT** |
| 21 | `bm-21` | Kannada (`ಕನ್ನಡ`) | PMKVY 4.0 Skill Training | PMKVY 4.0 Skill Training | 76.7% | #1 | **P@1 HIT** |
| 22 | `bm-22` | Malayalam (`മലയാളം`) | Rashtriya Vayoshri Yojana | Rashtriya Vayoshri Yojana | 74.7% | #1 | **P@1 HIT** |
| 23 | `bm-23` | Punjabi (`ਪੰਜਾਬੀ`) | Kisan Credit Card (KCC) | Kisan Credit Card (KCC) | 76.4% | #1 | **P@1 HIT** |
| 24 | `bm-24` | Urdu (`اردو`) | NSP Post-Matric Scholarship | NSP Post-Matric Scholarship | 73.9% | #1 | **P@1 HIT** |
| 25 | `bm-25` | Hinglish (Roman) | PM Jan Dhan Yojana | PM Jan Dhan Yojana | 67.2% | #1 | **P@1 HIT** |

---

## 3. Reproducibility & Guardrail Notes

- **Live Audit Execution:** Navigate to **Audit & Benchmark → Run 25-Query Benchmark Now** (`POST /api/benchmark/run`) in the YojanaSetu web app to re-run all 25 queries live and export fresh Markdown tables.
- **Confidence Guardrail (`< 0.42` Cosine Threshold):** Out-of-domain queries (e.g., `"pizza recipe with extra cheese"` scoring `~36.9%`) are automatically intercepted below `0.42` similarity rather than returning false welfare recommendations.
- **Zero-LLM Compliance:** All scores and rankings are computed solely via normalized cosine similarity over `2048-D` `param2-embedding` vectors without any generative LLM, reranker, or external translation API.
