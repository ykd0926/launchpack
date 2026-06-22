import {
  getProject,
  removeProjectSourceImportDraft,
  removeProjectSourceImportDrafts,
  saveProjectSourceImportDraft,
  saveProjectSourceImportDrafts,
} from "@/lib/first-slice-project";
import { importSourceFromText, importSourceFromUrl } from "@/lib/source-import";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_UPLOAD_BYTES = 300_000;
const MAX_IMAGE_UPLOAD_BYTES = 6_000_000;
const IMAGE_UPLOAD_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type ImportTarget = "website" | "readme" | "comparison";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isImportTarget(value: unknown): value is ImportTarget {
  return value === "website" || value === "readme" || value === "comparison";
}

function getImportTargetLabel(target: ImportTarget) {
  switch (target) {
    case "website":
      return "官网";
    case "readme":
      return "README";
    case "comparison":
      return "对比页";
  }
}

function toSafeFileName(value: string) {
  const extension = path.extname(value).toLowerCase() || ".png";
  const name = path
    .basename(value, extension)
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

  return `${name || "product-image"}${extension}`;
}

async function saveUploadedSourceImage(projectId: string, file: File) {
  const safeProjectId = projectId
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  const fileName = `${Date.now()}-${toSafeFileName(file.name)}`;
  const publicPath = `/generated/source-images/${safeProjectId}/${fileName}`;
  const filePath = `public/generated/source-images/${safeProjectId}/${fileName}`;
  const absolutePath = path.join(process.cwd(), filePath);

  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));

  return {
    filePath,
    publicPath,
  };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;

  if (!getProject(projectId)) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const payload = (await request.json()) as Record<string, unknown>;

      if (Array.isArray(payload.imports)) {
        const entries = payload.imports.map((item) => {
          const record = item as Record<string, unknown>;
          return {
            target: record?.target,
            url: normalizeString(record?.url),
          };
        });

        if (entries.length === 0) {
          return Response.json({ error: "请先填写至少一个 URL，再执行批量抓取。" }, { status: 400 });
        }

        const normalizedEntries: Array<{ target: ImportTarget; url: string }> = [];

        for (const entry of entries) {
          if (!isImportTarget(entry.target)) {
            return Response.json({ error: "批量抓取里包含暂不支持的导入目标。" }, { status: 400 });
          }

          if (!entry.url) {
            return Response.json({ error: "批量抓取的每一项都必须包含有效 URL。" }, { status: 400 });
          }

          normalizedEntries.push({
            target: entry.target,
            url: entry.url,
          });
        }

        const importedEntries = await Promise.all(
          normalizedEntries.map(async (entry) => {
            try {
              const imported = await importSourceFromUrl(entry.url);

              return {
                target: entry.target,
                mode: "url" as const,
                title: imported.title,
                summary: imported.summary,
                url: imported.url,
                sourceLabel: imported.url,
              };
            } catch (error) {
              throw new Error(
                `${getImportTargetLabel(entry.target)}抓取失败：${error instanceof Error ? error.message : "请稍后再试。"}`,
              );
            }
          }),
        );

        const project = saveProjectSourceImportDrafts(projectId, importedEntries);

        if (!project) {
          return Response.json({ error: "项目不存在。" }, { status: 404 });
        }

        return Response.json({
          imported: importedEntries
            .map((entry) => project.sourceImportDrafts.find((draft) => draft.target === entry.target))
            .filter(Boolean),
          project,
        });
      }

      const target = payload.target;

      if (!isImportTarget(target)) {
        return Response.json({ error: "暂不支持这个导入目标。" }, { status: 400 });
      }

      const imported = await importSourceFromUrl(normalizeString(payload.url));

      const project = saveProjectSourceImportDraft(projectId, {
        target,
        mode: "url",
        title: imported.title,
        summary: imported.summary,
        url: imported.url,
        sourceLabel: imported.url,
      });

      if (!project) {
        return Response.json({ error: "项目不存在。" }, { status: 404 });
      }

      return Response.json({
        imported: project.sourceImportDrafts.find((draft) => draft.target === target),
        target,
        project,
      });
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const target = formData.get("target");

      if (!isImportTarget(target)) {
        return Response.json({ error: "暂不支持这个导入目标。" }, { status: 400 });
      }

      const file = formData.get("file");

      if (!(file instanceof File)) {
        return Response.json({ error: "请选择一个本地文件后再导入。" }, { status: 400 });
      }

      if (file.size <= 0) {
        return Response.json({ error: "上传文件为空，暂时无法生成来源摘要。" }, { status: 400 });
      }

      if (IMAGE_UPLOAD_MIME_TYPES.has(file.type)) {
        if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
          return Response.json(
            { error: "图片过大。当前只支持 6MB 以内的 JPG、PNG 或 WebP 商品图。" },
            { status: 400 },
          );
        }

        const savedImage = await saveUploadedSourceImage(projectId, file);
        const project = saveProjectSourceImportDraft(projectId, {
          target,
          mode: "file",
          sourceType: "image",
          title: `商品图片：${file.name}`,
          summary: `已保存一张可用于素材生成的商品参考图：${file.name}。确认后会用于优化小红书图文、抖音视频主视觉和细节素材。`,
          url: savedImage.publicPath,
          filePath: savedImage.filePath,
          sourceLabel: savedImage.publicPath,
        });

        if (!project) {
          return Response.json({ error: "项目不存在。" }, { status: 404 });
        }

        return Response.json({
          imported: project.sourceImportDrafts.find((draft) => draft.target === target),
          target,
          project,
        });
      }

      if (file.size > MAX_UPLOAD_BYTES) {
        return Response.json(
          { error: "文件过大。当前只支持 300KB 以内的文本、Markdown、HTML 或 JSON 文件。" },
          { status: 400 },
        );
      }

      const fileText = await file.text();
      const imported = importSourceFromText(fileText, file.name);

      const project = saveProjectSourceImportDraft(projectId, {
        target,
        mode: "file",
        title: imported.title,
        summary: imported.summary,
        url: imported.url,
        sourceLabel: file.name,
      });

      if (!project) {
        return Response.json({ error: "项目不存在。" }, { status: 404 });
      }

      return Response.json({
        imported: project.sourceImportDrafts.find((draft) => draft.target === target),
        target,
        project,
      });
    }

    return Response.json({ error: "当前只支持 URL JSON 或 multipart 文件导入。" }, { status: 415 });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "抓取来源失败。",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as Record<string, unknown>;

    if (!Array.isArray(payload.targets) || payload.targets.length === 0) {
      return Response.json({ error: "请至少提供一个要丢弃的导入目标。" }, { status: 400 });
    }

    const invalidTarget = payload.targets.find((target) => !isImportTarget(target));

    if (invalidTarget) {
      return Response.json({ error: "批量丢弃里包含暂不支持的导入目标。" }, { status: 400 });
    }

    const project = removeProjectSourceImportDrafts(projectId, payload.targets);

    if (!project) {
      return Response.json({ error: "项目不存在。" }, { status: 404 });
    }

    return Response.json({ project });
  }

  const { searchParams } = new URL(request.url);
  const target = searchParams.get("target");

  if (!isImportTarget(target)) {
    return Response.json({ error: "暂不支持这个导入目标。" }, { status: 400 });
  }

  const project = removeProjectSourceImportDraft(projectId, target);

  if (!project) {
    return Response.json({ error: "项目不存在。" }, { status: 404 });
  }

  return Response.json({ project });
}
