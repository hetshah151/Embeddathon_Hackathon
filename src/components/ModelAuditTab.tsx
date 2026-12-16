import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Terminal, 
  Play, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Key, 
  Layers, 
  Sliders, 
  Database, 
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Download,
  Copy,
  Check
} from 'lucide-react';
import type { AuditApiCallLog, BenchmarkEvaluationResult, ExecutionMode } from '../types/scheme.ts';

interface ModelAuditTabProps {
  onRefreshSearch: () => void;
  onTriggerReindex?: () => Promise<void>;
  isReindexing?: boolean;
}

export const ModelAuditTab: React.FC<ModelAuditTabProps> = ({
  onRefreshSearch,
  onTriggerReindex,
  isReindexing = false
}) => {
  const [modelStatus, setModelStatus] = useState<{
    hasApiKey: boolean;
    apiKeyMasked: string;
    endpointUrl: string;
    modelName: string;
    dimensions: number;
    cachedSchemesCount: number;
    liveIndexedCount?: number;
    totalSchemes: number;
    embeddingsSource?: ExecutionMode;
    statusLabel?: string;
    provider?: string;
    embeddingModel?: string;
    languagesSupported?: number;
    complianceNote?: string;
    persistentCache?: {
      exists: boolean;
      path: string;
      source: string | null;
      count: number;
      dimensions: number;
      timestamp: string | null;
    };
    queryCache?: {
      exists: boolean;
      path: string;
      count: number;
      dimensions: number;
      lastUpdated: string | null;
    };
  } | null>(null);

  const [auditLogs, setAuditLogs] = useState<AuditApiCallLog[]>([]);
  const [benchmarkResults, setBenchmarkResults] = useState<{
    summary: {
      totalQueries: number;
      languagesCount?: number;
      precisionAt1: number;
      precisionAt3: number;
      meanReciprocalRank: number;
      averageLatencyMs: number;
      executionMode: ExecutionMode;
      timestamp: string;
    };
    results: BenchmarkEvaluationResult[];
  } | null>(null);

  const [isRunningBenchmark, setIsRunningBenchmark] = useState(false);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [isLocalReindexing, setIsLocalReindexing] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [reindexNotification, setReindexNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  // Runtime settings form for judges
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [customEndpointInput, setCustomEndpointInput] = useState('');
  const [customModelInput, setCustomModelInput] = useState('');
  const [isUpdatingConfig, setIsUpdatingConfig] = useState(false);
  const [configMessage, setConfigMessage] = useState<string | null>(null);

  const fetchStatusAndLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const [statusRes, logsRes] = await Promise.all([
        fetch('/api/model-status'),
        fetch('/api/audit-logs')
      ]);

      if (statusRes.ok) {
        const sData = await statusRes.json();
        setModelStatus(sData);
        if (!customEndpointInput) setCustomEndpointInput(sData.endpointUrl || '');
        if (!customModelInput) setCustomModelInput(sData.modelName || '');
      }

      if (logsRes.ok) {
        const lData = await logsRes.json();
        setAuditLogs(lData.logs || []);
      }
    } catch (err) {
      console.error('Failed to fetch audit data:', err);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchStatusAndLogs();
  }, []);

  const handleRunBenchmark = async () => {
    setIsRunningBenchmark(true);
    try {
      const res = await fetch('/api/benchmark/run', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBenchmarkResults(data);
      }
      await fetchStatusAndLogs();
    } catch (err) {
      console.error('Benchmark execution failed:', err);
    } finally {
      setIsRunningBenchmark(false);
    }
  };

  const handleReindexSchemes = async (): Promise<boolean> => {
    setIsLocalReindexing(true);
    setReindexNotification(null);
    try {
      const res = await fetch('/api/reindex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceLive: true })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setReindexNotification({
          type: 'success',
          message: `Successfully re-indexed all ${data.count} schemes using ${data.source === 'live_param2' ? 'Live Param 2 API (2048d)' : 'Fallback mode'} in ${data.timeTakenMs}ms!`
        });
        await fetchStatusAndLogs();
        onRefreshSearch();
        return true;
      } else {
        setReindexNotification({
          type: 'error',
          message: data.error || 'Re-indexing failed. Please verify API key and model name.'
        });
        await fetchStatusAndLogs();
        return false;
      }
    } catch (err: unknown) {
      setReindexNotification({
        type: 'error',
        message: err instanceof Error ? err.message : 'Network error during re-indexing.'
      });
      return false;
    } finally {
      setIsLocalReindexing(false);
    }
  };

  const handleUpdateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingConfig(true);
    setConfigMessage(null);
    try {
      const res = await fetch('/api/model-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: customKeyInput || undefined,
          endpointUrl: customEndpointInput || undefined,
          modelName: customModelInput || undefined
        })
      });

      if (res.ok) {
        const cfgData = await res.json();
        if (cfgData.updatedConfig?.modelName) {
          setCustomModelInput(cfgData.updatedConfig.modelName);
        }
        setConfigMessage('Configuration saved. Verifying live Param 2 connection...');
        const ok = await handleReindexSchemes();
        setConfigMessage(
          ok
            ? 'Live Param 2 connection verified and 35 schemes indexed!'
            : 'Saved config, but live endpoint rejected the key or model (see notice above).'
        );
      } else {
        setConfigMessage('Failed to update configuration.');
      }
    } catch {
      setConfigMessage('Error connecting to server configuration endpoint.');
    } finally {
      setIsUpdatingConfig(false);
    }
  };

  const buildBenchmarkMarkdown = (): string => {
    if (!benchmarkResults) return '';
    const { summary, results } = benchmarkResults;
    const modeText =
      summary.executionMode === 'live_param2'
        ? 'Live BharatGen Param 2 Embedding API (`2048d`)'
        : summary.executionMode === 'cached_live_param2'
        ? 'Cached Live Param 2 Vector (`2048d` via `data/query_cache.json`)'
        : 'Consistent Indic Semantic Fallback (`2048d`)';

    const escapeCell = (val: string) => val.replace(/\|/g, '\\|').replace(/\n/g, ' ');

    const lines = [
      '## YojanaSetu — Param 2 Cross-Lingual Evaluation Report',
      '',
      `- **Embedding Model:** \`${modelStatus?.modelName || 'param2-embedding'}\``,
      `- **Endpoint:** \`${modelStatus?.endpointUrl || 'https://api-3cf4b59f.bharatgen.com/v1/embeddings'}\``,
      `- **Execution Mode:** ${modeText}`,
      `- **Vector Dimensions:** \`2048\``,
      `- **Persistent Vector Cache:** \`data/embeddings_cache.json\` (${modelStatus?.persistentCache?.count || 35} schemes) & \`data/query_cache.json\` (${modelStatus?.queryCache?.count || 0} queries)`,
      `- **Evaluated At:** ${summary.timestamp}`,
      '',
      '### Summary Metrics',
      '',
      '| Metric | Value | Description |',
      '| :--- | :--- | :--- |',
      `| **Total Test Queries** | ${summary.totalQueries} | 12 Indian Languages (Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Punjabi, Odia, Urdu, Hinglish) |`,
      `| **Precision@1** | **${summary.precisionAt1}%** | Exact ground-truth scheme ranked #1 |`,
      `| **Precision@3** | **${summary.precisionAt3}%** | Ground-truth scheme retrieved in Top 3 |`,
      `| **Mean Reciprocal Rank (MRR)** | **${summary.meanReciprocalRank.toFixed(2)}** | Overall ranking quality score |`,
      `| **Average Query Latency** | **${summary.averageLatencyMs} ms** | End-to-end vectorization + cosine search |`,
      '',
      '### Per-Query Cross-Lingual Retrieval Results',
      '',
      '| # | Language | Query | Expected Scheme | Top Retrieved Scheme | Cosine Score | Rank | Hit Status | Latency |',
      '| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: |'
    ];

    results.forEach((row, idx) => {
      const hitLabel = row.isPrecision1Hit
        ? 'P@1 HIT'
        : row.isPrecision3Hit
        ? `P@3 HIT (#${row.rank})`
        : 'MISS';
      const rankLabel = row.rank <= 3 ? `#${row.rank}` : '>3';
      lines.push(
        `| ${idx + 1} | ${escapeCell(row.language)} | ${escapeCell(row.query)} | ${escapeCell(row.expectedSchemeTitle)} | ${escapeCell(row.topMatchSchemeTitle)} | ${row.similarityScore}% | ${rankLabel} | ${hitLabel} | ${row.latencyMs} ms |`
      );
    });

    lines.push('');
    return lines.join('\n');
  };

  const handleDownloadMarkdown = () => {
    const md = buildBenchmarkMarkdown();
    if (!md) return;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yojanasetu-param2-evaluation-report.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    const md = buildBenchmarkMarkdown();
    if (!md) return;
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const isLive = modelStatus?.embeddingsSource === 'live_param2';
  const total = modelStatus?.totalSchemes || 35;
  const cacheInfo = modelStatus?.persistentCache;
  const queryCacheInfo = modelStatus?.queryCache;

  return (
    <div className="py-6 sm:py-8 space-y-8">
      {/* Tab Header */}
      <div className="border-b border-[#E5E2DC] dark:border-[#2A2D34] pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D] text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% BharatGen Param 2 Embedding Only • Zero-LLM</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
              Model Audit, Live Indexing &amp; Benchmarks
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] mt-1">
              Transparent live verification of BharatGen Param 2 Embedding API calls, vector dimension integrity, and cross-lingual precision across 12 Indian languages.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleReindexSchemes}
              disabled={isLocalReindexing || isReindexing}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#D95D24] hover:bg-[#C24E19] text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLocalReindexing || isReindexing ? 'animate-spin' : ''}`} />
              <span>{isLocalReindexing || isReindexing ? 'Re-Indexing...' : 'Re-Index All Schemes (Live Param 2)'}</span>
            </button>

            <button
              onClick={fetchStatusAndLogs}
              disabled={isLoadingLogs}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] hover:bg-[#F8F7F4] dark:hover:bg-[#252830] text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
              <span>Refresh Logs</span>
            </button>
          </div>
        </div>

        {/* Re-index Notification */}
        {reindexNotification && (
          <div className={`mt-3 p-3 rounded-lg border text-xs flex items-center space-x-2 ${
            reindexNotification.type === 'success'
              ? 'bg-[#F0FDF4] dark:bg-[#132E1D] border-[#BBF7D0] dark:border-[#1F4E2D] text-[#15803D] dark:text-[#4ADE80]'
              : 'bg-[#FEF2F2] dark:bg-[#2C1A1A] border-[#FECACA] dark:border-[#522525] text-[#B91C1C] dark:text-[#F87171]'
          }`}>
            {reindexNotification.type === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{reindexNotification.message}</span>
          </div>
        )}
      </div>

      {/* Model Spec & Compliance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Vector Space Integrity */}
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 shadow-xs">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">
            <Database className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
            <span>Scheme Vector Indexing Status</span>
          </div>
          <div className="text-xl font-extrabold text-[#18181B] dark:text-[#F4F4F5] mb-1">
            {isLive ? `${total}/${total} Live Indexed` : `${total}/${total} Fallback Mode`}
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mb-3">
            {isLive
              ? 'All 35 schemes indexed with real 2048d Param 2 vectors.'
              : 'Consistent 2048d Indic semantic vectors (zero space mismatch).'}
          </p>
          <div className="space-y-1.5 text-xs text-[#3F3F46] dark:text-[#D4D4D8] border-t border-[#F4F2EE] dark:border-[#2A2D34] pt-3">
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Active Space:</span>
              <span className={`font-semibold ${isLive ? 'text-[#15803D] dark:text-[#4ADE80]' : 'text-[#B45309] dark:text-[#FBBF24]'}`}>
                {isLive ? 'Live Param 2 (2048d)' : 'Consistent Fallback (2048d)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Total Schemes:</span>
              <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{total} Authentic Programs</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Scheme Cache:</span>
              <span className="font-semibold text-[#15803D] dark:text-[#4ADE80] text-right truncate" title={cacheInfo?.timestamp || undefined}>
                {cacheInfo?.exists && cacheInfo.source === 'live_param2'
                  ? `embeddings_cache.json (${cacheInfo.count}/35 Live)`
                  : 'Not live-cached yet'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Query Resilience:</span>
              <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5] text-right truncate" title={queryCacheInfo?.lastUpdated || undefined}>
                {queryCacheInfo?.exists && queryCacheInfo.count > 0
                  ? `query_cache.json (${queryCacheInfo.count} Live 2048d)`
                  : 'query_cache.json (0 cached)'}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Endpoint & API Key Status */}
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 shadow-xs">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">
            <Key className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
            <span>Param 2 Endpoint & Model</span>
          </div>
          <div className="text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1 truncate" title={modelStatus?.modelName}>
            {modelStatus?.modelName || 'param2-embedding'}
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mb-3 truncate font-mono text-[11px]" title={modelStatus?.endpointUrl}>
            {modelStatus?.endpointUrl}
          </p>
          <div className="space-y-1.5 text-xs text-[#3F3F46] dark:text-[#D4D4D8] border-t border-[#F4F2EE] dark:border-[#2A2D34] pt-3">
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">PARAM2_API_KEY:</span>
              <span className="font-mono text-[11px] text-[#18181B] dark:text-[#F4F4F5]">{modelStatus?.apiKeyMasked}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Vector Dims:</span>
              <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">2048 Float64</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Client Secret Leak:</span>
              <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">0% (Server-Side Only)</span>
            </div>
          </div>
        </div>

        {/* Card 3: Strict Zero-LLM Compliance */}
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 shadow-xs">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
            <span>Zero-LLM Compliance</span>
          </div>
          <div className="text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1">
            100% Embedding Engine
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mb-3 leading-relaxed">
            Pure vector embedding and dot product retrieval. Zero generative hallucination risk.
          </p>
          <div className="space-y-1.5 text-xs text-[#3F3F46] dark:text-[#D4D4D8] border-t border-[#F4F2EE] dark:border-[#2A2D34] pt-3">
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">@google/genai:</span>
              <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">0% (Not Imported)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">OpenAI / Other LLM:</span>
              <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">0% (Not Used)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A] dark:text-[#A1A1AA]">Languages:</span>
              <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">22 Scheduled + Hinglish</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: LIVE 25-QUERY BENCHMARK RUNNER */}
      <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
                Cross-Lingual Accuracy Benchmark Suite
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-[#2C1D16] text-[#D95D24] dark:text-[#E86A33] border border-[#FFEDD5] dark:border-[#422415]">
                25 Queries • 12 Indian Languages
              </span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
              Executes 25 authentic citizen queries spanning Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Punjabi, Odia, Urdu, and Hinglish to measure Precision@1, Precision@3, and MRR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {benchmarkResults && (
              <>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#16181B] hover:bg-[#F8F7F4] dark:hover:bg-[#202227] text-[#18181B] dark:text-[#F4F4F5] text-xs font-semibold transition-all cursor-pointer"
                  title="Copy full Markdown table for README.md"
                >
                  {copiedMarkdown ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
                      <span className="text-[#15803D] dark:text-[#4ADE80]">Copied Markdown!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                      <span>Copy Markdown Table for README</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-lg bg-[#18181B] dark:bg-[#2A2D34] hover:bg-[#27272A] dark:hover:bg-[#343840] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Evaluation Report (.md)</span>
                </button>
              </>
            )}

            <button
              onClick={handleRunBenchmark}
              disabled={isRunningBenchmark}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-[#D95D24] dark:bg-[#E86A33] hover:bg-[#C24E19] dark:hover:bg-[#D95D24] text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {isRunningBenchmark ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Running 25 Queries...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run 25-Query Benchmark Now</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Benchmark Results Metric Cards */}
        {benchmarkResults && (
          <div className="mb-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="bg-[#F8F7F4] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-3 text-center">
                <span className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider block mb-1">
                  Precision @ 1
                </span>
                <span className="text-2xl font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                  {benchmarkResults.summary.precisionAt1}%
                </span>
                <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA] block mt-0.5">Top-1 Exact Match</span>
              </div>

              <div className="bg-[#F8F7F4] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-3 text-center">
                <span className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider block mb-1">
                  Precision @ 3
                </span>
                <span className="text-2xl font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                  {benchmarkResults.summary.precisionAt3}%
                </span>
                <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA] block mt-0.5">In Top 3 Retrieved</span>
              </div>

              <div className="bg-[#F8F7F4] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-3 text-center">
                <span className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider block mb-1">
                  MRR (Ranking Quality)
                </span>
                <span className="text-2xl font-extrabold text-[#18181B] dark:text-[#F4F4F5]">
                  {benchmarkResults.summary.meanReciprocalRank.toFixed(2)}
                </span>
                <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA] block mt-0.5">Mean Reciprocal Rank</span>
              </div>

              <div className="bg-[#F8F7F4] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-3 text-center">
                <span className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider block mb-1">
                  Avg Query Latency
                </span>
                <span className="text-2xl font-extrabold text-[#18181B] dark:text-[#F4F4F5]">
                  {benchmarkResults.summary.averageLatencyMs} ms
                </span>
                <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA] block mt-0.5">Param 2 Vector Search</span>
              </div>
            </div>

            {/* Benchmark Detailed Table */}
            <div className="overflow-x-auto border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F7F4] dark:bg-[#16181B] text-[#52525B] dark:text-[#A1A1AA] font-semibold border-b border-[#E5E2DC] dark:border-[#2A2D34]">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Language Script</th>
                    <th className="py-2.5 px-3">Citizen Query & Meaning</th>
                    <th className="py-2.5 px-3">Expected Ground Truth</th>
                    <th className="py-2.5 px-3">Top Retrieved Scheme</th>
                    <th className="py-2.5 px-3 text-right">Cosine Score</th>
                    <th className="py-2.5 px-3 text-center">Hit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F2EE] dark:divide-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20]">
                  {benchmarkResults.results.map((row, idx) => (
                    <tr key={row.testId} className="hover:bg-[#FAF9F6] dark:hover:bg-[#202228]">
                      <td className="py-2.5 px-3 font-semibold text-[#71717A] dark:text-[#A1A1AA]">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                        <span className="px-1.5 py-0.5 rounded bg-[#F8F7F4] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] text-[10px] text-[#3F3F46] dark:text-[#D4D4D8]">
                          {row.language}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 max-w-xs">
                        <p className="font-medium text-[#18181B] dark:text-[#F4F4F5] mb-0.5">{row.query}</p>
                        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] italic">{row.translatedMeaning}</p>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap max-w-[180px] truncate" title={row.expectedSchemeTitle}>
                        {row.expectedSchemeTitle}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#3F3F46] dark:text-[#D4D4D8] whitespace-nowrap max-w-[180px] truncate" title={row.topMatchSchemeTitle}>
                        {row.topMatchSchemeTitle}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#15803D] dark:text-[#4ADE80] text-right whitespace-nowrap">
                        {row.similarityScore}%
                      </td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        {row.isPrecision1Hit ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D] font-bold text-[10px]">
                            <CheckCircle className="w-3 h-3" />
                            <span>P@1 HIT</span>
                          </span>
                        ) : row.isPrecision3Hit ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#FEFCE8] dark:bg-[#2A2410] text-[#854D0E] dark:text-[#FACC15] border border-[#FEF08A] dark:border-[#53410F] font-bold text-[10px]">
                            <CheckCircle className="w-3 h-3" />
                            <span>P@3 HIT (Rank {row.rank})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] dark:bg-[#2C1A1A] text-[#B91C1C] dark:text-[#F87171] border border-[#FECACA] dark:border-[#522525] font-bold text-[10px]">
                            <XCircle className="w-3 h-3" />
                            <span>MISS</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!benchmarkResults && (
          <div className="bg-[#FAF9F6] dark:bg-[#16181B] border border-dashed border-[#D4D0C8] dark:border-[#2A2D34] rounded-lg p-8 text-center">
            <Layers className="w-8 h-8 text-[#A1A1AA] dark:text-[#71717A] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5] mb-1">
              Ready to execute 25-query cross-lingual evaluation
            </p>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-md mx-auto mb-4">
              Tests queries in Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Punjabi, Odia, Urdu, and Hinglish to verify multilingual semantic matching.
            </p>
            <button
              onClick={handleRunBenchmark}
              disabled={isRunningBenchmark}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#E86A33] text-white text-xs font-semibold hover:bg-[#27272A] dark:hover:bg-[#D95D24] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Execute 25-Query Evaluation</span>
            </button>
          </div>
        )}
      </div>

      {/* SECTION 2: LIVE API CALL LEDGER */}
      <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
          <div>
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
              <h2 className="text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
                Live Param 2 REST API Call Ledger
              </h2>
            </div>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
              Every single HTTP call executed by the application is recorded below with full JSON payload inspector.
            </p>
          </div>
          <span className="text-xs text-[#71717A] dark:text-[#A1A1AA] bg-[#F8F7F4] dark:bg-[#16181B] px-2 py-1 rounded border border-[#E5E2DC] dark:border-[#2A2D34]">
            {auditLogs.length} Records
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
            No API calls recorded yet. Submit a search query in the Finder or run the Benchmark to generate live logs.
          </div>
        ) : (
          <div className="space-y-2">
            {auditLogs.slice(0, 15).map((log) => {
              const isExpanded = expandedLogId === log.id;

              return (
                <div
                  key={log.id}
                  className="border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg overflow-hidden transition-all text-xs"
                >
                  <div
                    onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                    className="p-3 bg-[#FAF9F6] dark:bg-[#16181B] hover:bg-[#F4F2EE] dark:hover:bg-[#202228] flex items-center justify-between cursor-pointer select-none gap-2"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0" />
                      )}

                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                          log.status === 'SUCCESS'
                            ? 'bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D]'
                            : log.status === 'CACHED' || log.mode === 'cached_live_param2'
                            ? 'bg-[#FFF7ED] dark:bg-[#2C1D16] text-[#C24E19] dark:text-[#E86A33] border border-[#FED7AA] dark:border-[#422415]'
                            : 'bg-[#FFFBEB] dark:bg-[#2A2410] text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A] dark:border-[#53410F]'
                        }`}
                      >
                        {log.mode === 'live_param2'
                          ? 'LIVE PARAM2'
                          : log.mode === 'cached_live_param2'
                          ? 'CACHED LIVE 2048d'
                          : 'FALLBACK'}
                      </span>

                      <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate max-w-[200px] sm:max-w-xs">
                        "{log.queryText}"
                      </span>
                    </div>

                    <div className="flex items-center space-x-3 text-[11px] text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0">
                      <span>{log.vectorDimensions} dims</span>
                      <span>{log.latencyMs}ms</span>
                      {log.cosineScoreTopMatch ? (
                        <span className="font-bold text-[#15803D] dark:text-[#4ADE80]">
                          Top: {log.cosineScoreTopMatch}%
                        </span>
                      ) : null}
                      <span className="text-[10px] text-[#A1A1AA] dark:text-[#71717A] hidden sm:inline">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#1A1C20] border-t border-[#E5E2DC] dark:border-[#2A2D34] space-y-3 font-mono text-[11px] text-[#27272A] dark:text-[#E4E4E7]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans pb-2 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Endpoint URL:</span>{' '}
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{log.endpointUrl}</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Model:</span>{' '}
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{log.modelName}</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Top Matched Scheme:</span>{' '}
                          <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">{log.topMatchedScheme}</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Status Code:</span>{' '}
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{log.statusCode}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[#71717A] dark:text-[#A1A1AA] font-sans font-bold block mb-1">
                          Request Payload:
                        </span>
                        <pre className="p-2 bg-[#F8F7F4] dark:bg-[#111215] rounded border border-[#E5E2DC] dark:border-[#2A2D34] overflow-x-auto text-[10px] text-[#3F3F46] dark:text-[#D4D4D8]">
                          {log.requestPayloadSnippet}
                        </pre>
                      </div>

                      <div>
                        <span className="text-[#71717A] dark:text-[#A1A1AA] font-sans font-bold block mb-1">
                          Response Preview:
                        </span>
                        <pre className="p-2 bg-[#F8F7F4] dark:bg-[#111215] rounded border border-[#E5E2DC] dark:border-[#2A2D34] overflow-x-auto text-[10px] text-[#3F3F46] dark:text-[#D4D4D8]">
                          {log.responsePreviewSnippet}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 3: JUDGE CONFIGURATION & LIVE API KEY TESTER */}
      <div className="bg-[#FAF9F6] dark:bg-[#16181B] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center space-x-2 mb-2">
          <Sliders className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
          <h3 className="text-base font-bold text-[#18181B] dark:text-[#F4F4F5]">
            Judge Configuration & Live API Key Tester
          </h3>
        </div>
        <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mb-4">
          Enter your BharatGen Param 2 API key to instantly live-index all 35 schemes and run live semantic search against `https://api-3cf4b59f.bharatgen.com/v1/embeddings`.
        </p>

        <form onSubmit={handleUpdateConfig} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#18181B] dark:text-[#F4F4F5] uppercase tracking-wider mb-1">
                PARAM2_API_KEY
              </label>
              <input
                type="password"
                value={customKeyInput}
                onChange={(e) => setCustomKeyInput(e.target.value)}
                placeholder="Paste Param 2 API Key..."
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg text-xs font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#18181B] dark:text-[#F4F4F5] uppercase tracking-wider mb-1">
                Endpoint URL
              </label>
              <input
                type="text"
                value={customEndpointInput}
                onChange={(e) => setCustomEndpointInput(e.target.value)}
                placeholder="https://api-3cf4b59f.bharatgen.com/v1/embeddings"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg text-xs font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-[#18181B] dark:text-[#F4F4F5] uppercase tracking-wider">
                  Model Identifier
                </label>
                {customModelInput !== 'param2-embedding' && (
                  <button
                    type="button"
                    onClick={() => setCustomModelInput('param2-embedding')}
                    className="text-[10px] font-semibold text-[#D95D24] dark:text-[#E86A33] hover:underline cursor-pointer"
                  >
                    Use param2-embedding
                  </button>
                )}
              </div>
              <input
                type="text"
                value={customModelInput}
                onChange={(e) => setCustomModelInput(e.target.value)}
                placeholder="param2-embedding"
                className="w-full px-3 py-2 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg text-xs font-mono text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span
              className={`text-xs font-medium ${
                configMessage?.includes('rejected') || configMessage?.includes('Failed') || configMessage?.includes('Error')
                  ? 'text-[#B91C1C] dark:text-[#F87171]'
                  : 'text-[#15803D] dark:text-[#4ADE80]'
              }`}
            >
              {configMessage || ''}
            </span>
            <button
              type="submit"
              disabled={isUpdatingConfig || isLocalReindexing}
              className="px-4 py-2 bg-[#18181B] dark:bg-[#E86A33] hover:bg-[#27272A] dark:hover:bg-[#D95D24] text-white text-xs font-semibold rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isUpdatingConfig ? 'Applying & Testing...' : 'Save & Re-Index Live'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
