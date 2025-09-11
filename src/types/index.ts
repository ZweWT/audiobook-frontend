// Core entities matching backend schema

export interface Audiobook {
  id: string;
  title: string;
  author: string;
  summary?: string;
  price_cents: number;
  currency: string;
  zip_key: string;
  status: "pending" | "ready" | "published" | "failed";
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AudiobookFile {
  id: string;
  audiobook_id: string;
  file_key: string;
  file_name: string;
  transcript_key?: string;
  created_at: string;
}

export interface ProcessingEvent {
  id: string;
  audiobook_id: string;
  audiobook_file_id?: string;
  stage:
    | "upload"
    | "unpack"
    | "transcription_request"
    | "transcription_webhook"
    | "ai_summary"
    | "publish";
  outcome: "started" | "success" | "failed";
  message: string;
  error_json?: Record<string, unknown>;
  metadata_json?: Record<string, unknown>;
  correlation_id?: string;
  created_at: string;
}

export interface User {
  id: string;
  clerk_user_id: string;
  role: "admin" | "user";
  created_at: string;
}

export interface CartItem {
  audiobook_id: string;
  quantity: number;
  price_cents: number;
}

export interface Cart {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: "pending" | "completed" | "cancelled";
  total_cents: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  audiobook_id: string;
  quantity: number;
  price_cents: number;
  created_at: string;
}

// Frontend-specific types

export interface AudiobookWithFiles extends Audiobook {
  files: AudiobookFile[];
  processing_events: ProcessingEvent[];
}

export interface CartItemWithBook extends CartItem {
  audiobook: Audiobook;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// Form types
export interface UploadAudiobookForm {
  title: string;
  author: string;
  price_cents: number;
  currency: string;
  zip_file: File;
}

export interface AudiobookMetadata {
  title: string;
  author: string;
  summary?: string;
  price_cents: number;
  currency: string;
}

// API Error types
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Upload status tracking
export interface UploadProgress {
  status: "idle" | "uploading" | "processing" | "complete" | "error";
  progress: number;
  message: string;
}

// Processing status for admin dashboard
export interface ProcessingStatus {
  stage: ProcessingEvent["stage"];
  status: ProcessingEvent["outcome"];
  message: string;
  timestamp: string;
}

// Upload presigned URL response
export interface PresignedUploadResponse {
  upload_url: string;
  file_key: string;
}

// Processing status response
export interface ProcessingStatusResponse {
  status: string;
  events: ProcessingEvent[];
}
