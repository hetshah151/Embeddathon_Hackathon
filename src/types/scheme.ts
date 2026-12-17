/**
 * Scheme definitions and search result types for YojanaSetu
 */

export interface Scheme {
  id: string;
  title: string;
  hindi_title?: string;
  ministry: string;
  category: 'Agriculture' | 'Business & Loans' | 'Education' | 'Healthcare' | 'Housing & Women' | 'Social Security & Energy';
  target_group: string;
  citizen_need?: string;
  benefit_summary: string;
  eligibility_criteria: string[];
  documents_required: string[];
  official_portal: string;
  indexing_text: string;
  status?: string;
  last_verified?: string;
  summaries?: Partial<
    Record<
      'hi' | 'gu' | 'ta' | 'mr' | 'bn' | 'te' | 'kn' | 'ml' | 'pa' | 'or' | 'ur' | 'hinglish',
      string
    >
  >;
}

export interface SearchResultItem extends Scheme {
  similarity: number; // 0.0 to 1.0
  similarityPercent: number; // 0.0 to 100.0 (e.g. 89.4)
  rank: number;
}

export type ExecutionMode = 'live_param2' | 'cached_live_param2' | 'fallback_mode';

export interface SearchResponse {
  query: string;
  detectedLanguage: string;
  executionMode: ExecutionMode;
  vectorSourceLabel?: string;
  latencyMs: number;
  lowConfidence?: boolean;
  confidenceThreshold?: number;
  results: SearchResultItem[];
  modelInfo: {
    modelName: string;
    endpointUrl: string;
    embeddingDimensions: number;
  };
}

export interface SimilarSchemesResponse {
  sourceSchemeId: string;
  sourceSchemeTitle: string;
  executionMode: ExecutionMode;
  vectorSource: 'live_param2' | 'cached_live_param2';
  apiLatencyMs: number;
  computeTimeMs: number;
  similarSchemes: SearchResultItem[];
}

export interface SchemeClusterMember {
  scheme: Scheme;
  closestCounterpart: {
    id: string;
    title: string;
    hindi_title?: string;
    category: string;
    ministry: string;
    similarity: number;
    similarityPercent: number;
  };
  centroidSimilarityPercent: number;
  isCentroid: boolean;
}

export interface SemanticCluster {
  clusterId: string;
  label: string;
  dominantCategory: string;
  avgIntraClusterSimilarity: number;
  centroidSchemeId: string;
  members: SchemeClusterMember[];
}

export interface SchemeOverlapPair {
  schemeA: { id: string; title: string; category: string };
  schemeB: { id: string; title: string; category: string };
  similarity: number;
  similarityPercent: number;
  crossCategory: boolean;
}

export interface SemanticClustersResponse {
  totalSchemes: number;
  totalClusters: number;
  pairwiseComparisons: number;
  vectorSource: 'live_param2' | 'cached_live_param2';
  vectorSourceLabel: string;
  computeTimeMs: number;
  clusters: SemanticCluster[];
  topOverlapPairs: SchemeOverlapPair[];
}

export interface AuditApiCallLog {
  id: string;
  timestamp: string;
  endpointUrl: string;
  modelName: string;
  mode: ExecutionMode;
  requestType: 'search_query' | 'batch_indexing' | 'benchmark';
  queryText: string;
  status: 'SUCCESS' | 'ERROR' | 'CACHED';
  statusCode: number;
  latencyMs: number;
  vectorDimensions: number;
  cosineScoreTopMatch?: number;
  topMatchedScheme?: string;
  requestPayloadSnippet: string;
  responsePreviewSnippet: string;
}

export interface BenchmarkQueryTest {
  id: string;
  language: string;
  query: string;
  translatedMeaning: string;
  expectedSchemeId: string;
  expectedSchemeTitle: string;
}

export interface BenchmarkEvaluationResult {
  testId: string;
  language: string;
  query: string;
  translatedMeaning: string;
  expectedSchemeId: string;
  expectedSchemeTitle: string;
  topMatchSchemeId: string;
  topMatchSchemeTitle: string;
  similarityScore: number;
  top3MatchIds: string[];
  isPrecision1Hit: boolean;
  isPrecision3Hit: boolean;
  rank: number; // 1, 2, 3 or >3
  reciprocalRank: number; // 1/rank
  latencyMs: number;
  vectorSourceLabel?: string;
}
