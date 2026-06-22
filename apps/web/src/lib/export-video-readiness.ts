import type { AvatarExplainerVideo } from "./avatar-explainer-video";
import type { ProductCreativeRoute } from "./product-creative-router";

type MaterialSourceType = AvatarExplainerVideo["renderPackage"]["materialImageBindings"][number]["sourceType"];

export interface ExportVideoReadinessSummary {
  readyForVideoHandoff: boolean;
  productTypeLabel: string;
  template: {
    id: string;
    label: string;
    templateFamily: string;
    firstThreeSeconds: string;
  };
  materialLayoutProfile: string;
  materialGenerationReadiness: AvatarExplainerVideo["renderPackage"]["materialGenerationReadiness"];
  materialSourceCounts: Record<MaterialSourceType, number>;
  materialBindingCount: number;
  materialReadinessLabel: string;
  manifestCoverageLabel: string;
  sceneAssemblyCount: number;
  sceneAssemblyReadinessLabel: string;
  readinessItems: {
    label: string;
    value: string;
    tone: "ready" | "warning";
  }[];
}

function extractMaterialLayoutProfile(compositionHtml: string) {
  return compositionHtml.match(/data-material-layout-profile="([^"]+)"/)?.[1] ?? "single-focus-seeding";
}

function countMaterialSources(video: AvatarExplainerVideo) {
  return video.renderPackage.materialImageBindings.reduce<Record<MaterialSourceType, number>>(
    (counts, binding) => ({
      ...counts,
      [binding.sourceType]: counts[binding.sourceType] + 1,
    }),
    {
      generated_material_image: 0,
      uploaded_reference_image: 0,
      demo_fallback_image: 0,
    },
  );
}

export function buildExportVideoReadinessSummary(
  video: AvatarExplainerVideo,
  creativeRoute: ProductCreativeRoute,
): ExportVideoReadinessSummary {
  const materialSourceCounts = countMaterialSources(video);
  const materialGenerationReadiness = video.renderPackage.materialGenerationReadiness;
  const materialBindingCount = video.renderPackage.materialImageBindings.length;
  const sceneAssemblyCount = video.renderPackage.sceneAssemblyPlan.length;
  const realMaterialCount =
    materialSourceCounts.generated_material_image + materialSourceCounts.uploaded_reference_image;
  const readyForVideoHandoff = materialBindingCount > 0 && sceneAssemblyCount === video.scenes.length;
  const materialReadinessLabel =
    materialSourceCounts.generated_material_image > 0
      ? "已使用生成素材图"
      : materialSourceCounts.uploaded_reference_image > 0
        ? "已使用用户商品图"
        : "当前使用示例图，可先发布草稿或继续生成素材";

  const sceneAssemblyReadinessLabel =
    sceneAssemblyCount === video.scenes.length
      ? `${sceneAssemblyCount} 段场景已绑定素材、镜头和动效意图`
      : `${sceneAssemblyCount}/${video.scenes.length} 段场景已完成素材装配`;

  return {
    readyForVideoHandoff,
    productTypeLabel: creativeRoute.productTypeLabel,
    template: {
      id: video.renderPackage.videoTemplate.id,
      label: video.renderPackage.videoTemplate.label,
      templateFamily: video.renderPackage.videoTemplate.templateFamily,
      firstThreeSeconds: video.renderPackage.videoTemplate.firstThreeSeconds,
    },
    materialLayoutProfile: extractMaterialLayoutProfile(video.renderPackage.compositionHtml),
    materialGenerationReadiness,
    materialSourceCounts,
    materialBindingCount,
    materialReadinessLabel,
    manifestCoverageLabel: materialGenerationReadiness.manifestCoverageLabel,
    sceneAssemblyCount,
    sceneAssemblyReadinessLabel,
    readinessItems: [
      {
        label: "产品类型",
        value: creativeRoute.productTypeLabel,
        tone: "ready",
      },
      {
        label: "视频模板",
        value: video.renderPackage.videoTemplate.label,
        tone: "ready",
      },
      {
        label: "素材图使用",
        value:
          realMaterialCount > 0
            ? `${realMaterialCount}/${materialBindingCount} 张来自生成或用户图片`
            : `${materialBindingCount} 张示例图，建议继续生成素材`,
        tone: realMaterialCount > 0 ? "ready" : "warning",
      },
      {
        label: "画面布局",
        value: extractMaterialLayoutProfile(video.renderPackage.compositionHtml),
        tone: "ready",
      },
    ].concat({
      label: "场景装配",
      value: sceneAssemblyReadinessLabel,
      tone: sceneAssemblyCount === video.scenes.length ? "ready" : "warning",
    }, {
      label: "生成素材就绪",
      value: materialGenerationReadiness.manifestCoverageLabel,
      tone: materialGenerationReadiness.readyForTemplateRendering ? "ready" : "warning",
    }) as ExportVideoReadinessSummary["readinessItems"],
  };
}
