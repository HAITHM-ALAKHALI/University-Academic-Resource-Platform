import { test } from "node:test";
import assert from "node:assert/strict";

import {
  formatBytes,
  normalizeContent,
  normalizeContents,
  resolveContentFileUrl,
} from "../../src/services/normalize/content.ts";

const API_ORIGIN = "https://api.example.edu";

test("formatBytes handles missing and invalid values", () => {
  assert.equal(formatBytes(undefined), undefined);
  assert.equal(formatBytes(null), undefined);
  assert.equal(formatBytes(Number.NaN), undefined);
  assert.equal(formatBytes(-1), undefined);
});

test("formatBytes formats common sizes", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1.5 KB");
  assert.equal(formatBytes(1048576), "1 MB");
  assert.equal(formatBytes(5 * 1024 * 1024), "5 MB");
});

test("resolveContentFileUrl returns undefined without a path", () => {
  assert.equal(resolveContentFileUrl(undefined, API_ORIGIN), undefined);
  assert.equal(resolveContentFileUrl(null, API_ORIGIN), undefined);
  assert.equal(resolveContentFileUrl("", API_ORIGIN), undefined);
});

test("resolveContentFileUrl builds an absolute API-origin URL", () => {
  assert.equal(
    resolveContentFileUrl("course_contents/abc.pdf", API_ORIGIN),
    "https://api.example.edu/storage/course_contents/abc.pdf",
  );
});

test("resolveContentFileUrl trims leading slashes and trailing origin slashes", () => {
  assert.equal(
    resolveContentFileUrl("/course_contents/abc.pdf", "https://api.example.edu/"),
    "https://api.example.edu/storage/course_contents/abc.pdf",
  );
});

test("resolveContentFileUrl encodes unsafe path segments", () => {
  assert.equal(
    resolveContentFileUrl("course_contents/lecture 1.pdf", API_ORIGIN),
    "https://api.example.edu/storage/course_contents/lecture%201.pdf",
  );
});

test("resolveContentFileUrl leaves absolute HTTP URLs unchanged", () => {
  assert.equal(
    resolveContentFileUrl("http://cdn.example.edu/a.pdf", API_ORIGIN),
    "http://cdn.example.edu/a.pdf",
  );
});

test("resolveContentFileUrl leaves absolute HTTPS URLs unchanged", () => {
  assert.equal(
    resolveContentFileUrl("https://cdn.example.edu/a b.pdf", API_ORIGIN),
    "https://cdn.example.edu/a b.pdf",
  );
  assert.equal(
    resolveContentFileUrl("https://cdn.example.edu/a.pdf", undefined),
    "https://cdn.example.edu/a.pdf",
  );
});

test("resolveContentFileUrl does not duplicate an existing storage prefix", () => {
  assert.equal(
    resolveContentFileUrl("storage/course_contents/a.pdf", API_ORIGIN),
    "https://api.example.edu/storage/course_contents/a.pdf",
  );
  assert.equal(
    resolveContentFileUrl("/storage/course_contents/a.pdf", API_ORIGIN),
    "https://api.example.edu/storage/course_contents/a.pdf",
  );
});

test("resolveContentFileUrl never builds a frontend-relative URL", () => {
  assert.equal(resolveContentFileUrl("course_contents/a.pdf", undefined), undefined);
  assert.equal(resolveContentFileUrl("course_contents/a.pdf", null), undefined);
  assert.equal(resolveContentFileUrl("course_contents/a.pdf", ""), undefined);
  assert.equal(resolveContentFileUrl("course_contents/a.pdf", "/api"), undefined);
  assert.equal(resolveContentFileUrl("storage/a.pdf", "/api"), undefined);
});

test("normalizeContent adds a formatted size and an absolute file URL", () => {
  const content = normalizeContent(
    {
      content_id: 1,
      course_doctor_id: 2,
      content_type_id: 3,
      uploaded_by: 4,
      title: "محاضرة 1",
      description: null,
      source_type: "file",
      file_path: "course_contents/lecture-1.pdf",
      file_name: "lecture-1.pdf",
      file_size: 2048,
      file_extension: "pdf",
      download_count: 5,
      status: "approved",
      created_at: "2026-01-01 10:00:00",
    },
    API_ORIGIN,
  );

  assert.equal(content.file_size_formatted, "2 KB");
  assert.equal(
    content.file_url,
    "https://api.example.edu/storage/course_contents/lecture-1.pdf",
  );
  assert.equal(content.status, "approved");
});

test("normalizeContent never invents an uploader name", () => {
  const withoutUploader = normalizeContent(
    {
      content_id: 1,
      course_doctor_id: 2,
      content_type_id: 3,
      uploaded_by: 4,
      title: "x",
      source_type: "file",
      created_at: "2026-01-01",
    },
    API_ORIGIN,
  );

  assert.equal(withoutUploader.uploaded_by_name, undefined);

  const blankUploader = normalizeContent(
    {
      content_id: 1,
      course_doctor_id: 2,
      content_type_id: 3,
      title: "x",
      uploaded_by_name: "   ",
      source_type: "file",
      created_at: "2026-01-01",
    },
    API_ORIGIN,
  );

  assert.equal(blankUploader.uploaded_by_name, undefined);
});

test("normalizeContent uses the uploader relation when the backend provides it", () => {
  const content = normalizeContent(
    {
      content_id: 1,
      course_doctor_id: 2,
      content_type_id: 3,
      title: "x",
      source_type: "file",
      created_at: "2026-01-01",
      uploader: { user_id: 9, full_name: "أ. سارة" },
    },
    API_ORIGIN,
  );

  assert.equal(content.uploaded_by_name, "أ. سارة");
});

test("normalizeContent does not build a file URL for video sources", () => {
  const content = normalizeContent(
    {
      content_id: 2,
      course_doctor_id: 3,
      content_type_id: 1,
      title: "فيديو",
      source_type: "video",
      video_url: "https://example.edu/v/1",
      created_at: "2026-01-01",
    },
    API_ORIGIN,
  );

  assert.equal(content.file_url, undefined);
  assert.equal(content.video_url, "https://example.edu/v/1");
});

test("normalizeContent applies safe defaults for missing optional fields", () => {
  const content = normalizeContent(
    {
      content_id: 3,
      course_doctor_id: 1,
      content_type_id: 1,
      title: "x",
      created_at: "2026-01-01",
    },
    API_ORIGIN,
  );

  assert.equal(content.status, "pending");
  assert.equal(content.download_count, 0);
  assert.equal(content.uploaded_by, 0);
  assert.equal(content.source_type, "file");
});

test("normalizeContents maps every record", () => {
  const contents = normalizeContents(
    [
      {
        content_id: 1,
        course_doctor_id: 1,
        content_type_id: 1,
        title: "أ",
        created_at: "2026-01-01",
      },
      {
        content_id: 2,
        course_doctor_id: 1,
        content_type_id: 1,
        title: "ب",
        created_at: "2026-01-01",
      },
    ],
    API_ORIGIN,
  );

  assert.deepEqual(
    contents.map((content) => content.content_id),
    [1, 2],
  );
});

test("normalizeContent omits file_url when the API origin is unknown", () => {
  const content = normalizeContent(
    {
      content_id: 9,
      course_doctor_id: 1,
      content_type_id: 1,
      title: "x",
      source_type: "file",
      file_path: "course_contents/a.pdf",
      created_at: "2026-01-01",
    },
    undefined,
  );

  assert.equal(content.file_url, undefined);
});
