import type {
  ContentEntity,
  ContentSourceType,
  ContentStatus,
} from "../../types/content";
import { isAbsoluteHttpUrl, trimTrailingSlashes } from "../apiConfig.ts";

/**
 * Shape returned by `GET /api/contents`.
 *
 * The backend returns the raw `contents` row: byte-sized `file_size`, a
 * disk-relative `file_path`, an integer `uploaded_by`, and no URL or formatted
 * size. `uploader` / `uploaded_by_name` are only present if the backend starts
 * eager-loading the relation, so both are treated as optional.
 */
export interface ContentWire {
  content_id: number;
  course_doctor_id: number;
  content_type_id: number;
  uploaded_by?: number | null;
  uploaded_by_name?: string | null;
  title: string;
  description?: string | null;
  source_type?: ContentSourceType;
  file_path?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  file_extension?: string | null;
  video_url?: string | null;
  download_count?: number | null;
  status?: ContentStatus;
  created_at?: string;
  updated_at?: string;
  uploader?: {
    user_id?: number;
    full_name?: string | null;
  } | null;
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/**
 * Formats a byte count for display (e.g. `1.5 MB`).
 * Returns `undefined` when the value is missing or not a finite number.
 */
export function formatBytes(bytes: number | null | undefined): string | undefined {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return undefined;
  }

  if (bytes < 1024) {
    return `${Math.round(bytes)} ${BYTE_UNITS[0]}`;
  }

  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    BYTE_UNITS.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const rounded = Math.round(value * 10) / 10;

  return `${rounded} ${BYTE_UNITS[exponent]}`;
}

/**
 * Builds an absolute public URL for a file stored on Laravel's `public` disk.
 *
 * - An already absolute http(s) URL is returned unchanged.
 * - A path that already starts with `storage/` is not prefixed twice.
 * - Without an absolute API origin the value is `undefined`, so a relative path
 *   can never be rendered against the frontend origin.
 */
export function resolveContentFileUrl(
  filePath: string | null | undefined,
  apiOrigin?: string | null,
): string | undefined {
  if (!filePath) return undefined;

  const trimmedPath = filePath.trim();
  if (!trimmedPath) return undefined;

  if (isAbsoluteHttpUrl(trimmedPath)) return trimmedPath;
  if (typeof apiOrigin !== "string" || !isAbsoluteHttpUrl(apiOrigin)) {
    return undefined;
  }

  const cleanPath = trimmedPath
    .replace(/^\/+/, "")
    .replace(/^storage\//i, "");
  if (!cleanPath) return undefined;

  const encodedPath = cleanPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${trimTrailingSlashes(apiOrigin)}/storage/${encodedPath}`;
}

/**
 * Maps a content wire record to the canonical frontend model.
 *
 * Uploader names are never invented: when the backend does not provide one,
 * `uploaded_by_name` stays `undefined` and the UI renders a neutral placeholder.
 */
export function normalizeContent(
  wire: ContentWire,
  apiOrigin?: string | null,
): ContentEntity {
  const sourceType: ContentSourceType = wire.source_type ?? "file";
  const uploadedByName =
    wire.uploaded_by_name?.trim() || wire.uploader?.full_name?.trim() || undefined;

  return {
    content_id: wire.content_id,
    course_doctor_id: wire.course_doctor_id,
    content_type_id: wire.content_type_id,
    uploaded_by: wire.uploaded_by ?? 0,
    uploaded_by_name: uploadedByName,
    title: wire.title ?? "",
    description: wire.description ?? null,
    source_type: sourceType,
    file_path: wire.file_path ?? undefined,
    file_name: wire.file_name ?? undefined,
    file_size: typeof wire.file_size === "number" ? wire.file_size : undefined,
    file_size_formatted: formatBytes(wire.file_size),
    file_extension: wire.file_extension ?? undefined,
    video_url: wire.video_url ?? undefined,
    download_count: wire.download_count ?? 0,
    status: wire.status ?? "pending",
    created_at: wire.created_at ?? "",
    updated_at: wire.updated_at,
    file_url:
      sourceType === "file"
        ? resolveContentFileUrl(wire.file_path, apiOrigin)
        : undefined,
  };
}

export function normalizeContents(
  wires: ContentWire[],
  apiOrigin?: string | null,
): ContentEntity[] {
  return wires.map((wire) => normalizeContent(wire, apiOrigin));
}
