export type ChallengeCategory = 'Industry Professional' | 'Engineering Student';

export interface ChallengeQuestion {
  id: string;
  domain: string;
  standard?: string;
  question: string;
  options: string[];
}

export interface StartChallengePayload {
  p_edition: string;
  p_full_name: string;
  p_email: string;
  p_category: ChallengeCategory;
  p_location: string;
  p_linkedin_url: string | null;
  p_publish_consent: boolean;
}

export interface StartChallengeResponse {
  attempt_id: string;
  reference_code: string;
  started_at?: string;
  duration_seconds?: number;
  questions: ChallengeQuestion[];
}

export interface GradeChallengePayload {
  p_attempt_id: string;
  p_answers: Record<string, number>;
  p_tab_switches: number;
}

export interface GradeChallengeResponse {
  attempt_id?: string;
  reference_code: string;
  edition?: string;
  attempted_count?: number;
  time_taken_seconds?: number;
  submitted_at?: string;
  status?: string;
}

export interface CheckChallengeResultPayload {
  p_edition: string;
  p_email: string;
  p_reference_code: string;
}

export interface ScorecardDomainStat {
  domain: string;
  correct: number;
  total: number;
}

export interface AnswerKeyItem {
  id: string;
  domain?: string;
  standard?: string;
  question: string;
  options: string[];
  selected_index: number | null;
  correct_index: number;
  is_correct: boolean;
  explanation?: string;
}

export interface CheckChallengeResultResponse {
  status: 'sealed' | 'declared' | 'not_found' | string;
  edition: string;
  reference_code?: string;
  full_name?: string;
  category?: ChallengeCategory | string;
  location?: string;
  merit_score?: number;
  accuracy_score?: number;
  speed_bonus?: number;
  correct_count?: number;
  total_questions?: number;
  time_taken_seconds?: number;
  distinction?: boolean;
  rank?: number | null;
  verification_id?: string;
  result_day_utc?: string;
  domain_breakdown?: ScorecardDomainStat[];
  answer_key?: AnswerKeyItem[];
  message?: string;
}

export class ChallengeRpcError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ChallengeRpcError';
    this.code = code;
  }
}

function getSupabaseConfig(): { url: string; key: string } {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const url = rawUrl.replace(/\/+$/, '');

  if (!url || !key) {
    throw new ChallengeRpcError(
      'CONFIG_MISSING',
      'Examination service configuration is missing. Please verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
  return { url, key };
}

async function postRpc<TResponse>(rpcName: string, body: unknown): Promise<TResponse> {
  const { url, key } = getSupabaseConfig();

  const headers: Record<string, string> = {
    apikey: key,
    'Content-Type': 'application/json',
  };

  // Never send an sb_publishable_ key in the Authorization header (Supabase returns 401)
  if (!key.startsWith('sb_')) {
    headers.Authorization = `Bearer ${key}`;
  }

  let response: Response;
  try {
    response = await fetch(`${url}/rest/v1/rpc/${rpcName}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new ChallengeRpcError(
      'NETWORK_ERROR',
      'Unable to reach the examination server. Please check your internet connection and try again.'
    );
  }

  let data: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const errObj = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
    const rawMsg = String(errObj.message || errObj.error || errObj.hint || text || `HTTP ${response.status}`);
    const upper = rawMsg.toUpperCase();

    if (upper.includes('DUPLICATE_EMAIL')) {
      throw new ChallengeRpcError(
        'DUPLICATE_EMAIL',
        'Institutional Notice: Strictly one attempt per email address is permitted. An examination attempt for this email has already been recorded for Edition 2026-12.'
      );
    }

    if (upper.includes('EXAM_CLOSED')) {
      throw new ChallengeRpcError(
        'EXAM_CLOSED',
        'The submission window for Edition 2026-12 has closed (31 Dec 2026, 11:59 PM IST). Official Results & Hall of Fame will be declared on Result Day: 01 Jan 2027 at 10:00 PM IST (16:30 UTC).'
      );
    }

    if (upper.includes('NOT_FOUND') || upper.includes('INVALID_REFERENCE')) {
      throw new ChallengeRpcError(
        'NOT_FOUND',
        'No matching examination record was found for that Edition, Email, and Reference Code.'
      );
    }

    throw new ChallengeRpcError('RPC_ERROR', rawMsg);
  }

  return data as TResponse;
}

export function startChallenge(payload: StartChallengePayload): Promise<StartChallengeResponse> {
  return postRpc<StartChallengeResponse>('start_challenge', payload);
}

export function gradeChallenge(payload: GradeChallengePayload): Promise<GradeChallengeResponse> {
  return postRpc<GradeChallengeResponse>('grade_challenge', payload);
}

export function checkChallengeResult(
  payload: CheckChallengeResultPayload
): Promise<CheckChallengeResultResponse> {
  return postRpc<CheckChallengeResultResponse>('check_challenge_result', payload);
}
