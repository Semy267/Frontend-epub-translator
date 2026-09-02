declare interface IProject {
  id: string;
  user_id?: string | null;
  name: string;
  description?: string | null;
  source_language: string;
  target_language: string;
  status:
    | "DRAFT"
    | "READY"
    | "QUEUED"
    | "TRANSLATING"
    | "COMPLETED"
    | "FAILED"
    | "CANCELLED";
  submit_kind: "REPLACE" | "APPEND_TEXT" | "APPEND_BLOCK";
  custom_instructions?: string | null;
  original_filename?: string | null;
  source_file_path?: string | null;
  output_file_path?: string | null;
  cache_dir_path?: string | null;
  epub_metadata?: {
    title?: string;
    author?: string;
    language?: string;
  } | null;
  created_at: string;
  updated_at: string;
}

declare interface IChapter {
  id: string;
  project_id: string;
  order: number;
  title?: string | null;
  source_identifier: string;
  created_at: string;
}

declare interface IChapterPreview {
  chapter_id: string;
  title?: string | null;
  original_html?: string | null;
  translated_html?: string | null;
  translation_available: boolean;
}

declare interface ITranslationJob {
  id: string;
  project_id: string;
  celery_task_id?: string | null;
  status:
    | "QUEUED"
    | "TRANSLATING"
    | "CANCEL_REQUESTED"
    | "CANCELLED"
    | "COMPLETED"
    | "FAILED";
  progress: number;
  current_stage?: string | null;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  error_message?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

declare interface IGlossaryEntry {
  id: string;
  project_id: string;
  source_term: str;
  target_term: str;
  description?: string | null;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

declare interface IProjectAnalytics {
  project_id: string;
  total_chunks: number;
  completed_chunks: number;
  tm_hits: number;
  llm_calls: number;
  tm_hit_rate: number;
  input_tokens: number;
  cached_input_tokens: number;
  output_tokens: number;
  estimated_cost_usd: number | null;
}
