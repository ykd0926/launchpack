import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function assertFileExists(path, note) {
  if (!existsSync(join(root, path))) {
    throw new Error(`${path} is missing ${note}`);
  }
}

function assertContains(file, expected, note) {
  const content = read(file);

  if (!content.includes(expected)) {
    throw new Error(`${file} is missing ${note}: ${expected}`);
  }
}

function assertNotContains(file, unexpected, note) {
  const content = read(file);

  if (content.includes(unexpected)) {
    throw new Error(`${file} should not contain ${note}: ${unexpected}`);
  }
}

const standardFile = "src/lib/platform-material-standard.ts";

assertFileExists(standardFile, "platform material standard layer");

const contractChecks = [
  {
    file: standardFile,
    expected: 'export type PlatformId = "douyin" | "xiaohongshu" | "wechat_channels";',
    note: "supported platform ids include video channels",
  },
  {
    file: standardFile,
    expected: 'automationMode: "authorized_api_or_assisted_publish"',
    note: "Douyin conservative automation mode",
  },
  {
    file: standardFile,
    expected: 'automationMode: "assisted_publish"',
    note: "assisted publish mode for non-authorized platforms",
  },
  {
    file: standardFile,
    expected: 'id: "wechat_channels"',
    note: "WeChat Channels platform standard",
  },
  {
    file: standardFile,
    expected: "getPlatformMaterialStandards",
    note: "standards accessor",
  },
  {
    file: "src/app/projects/[projectId]/assets/page.tsx",
    expected: "平台素材包",
    note: "frontstage platform material pack naming",
  },
  {
    file: "src/app/projects/[projectId]/assets/page.tsx",
    expected: "自动/半自动分发",
    note: "user-facing distribution automation boundary",
  },
  {
    file: "src/app/projects/[projectId]/assets/page.tsx",
    expected: "getPlatformMaterialStandards",
    note: "assets page renders platform standards",
  },
  {
    file: "src/lib/channel-draft-action.ts",
    expected: "creator.douyin.com",
    note: "Douyin assisted draft target",
  },
  {
    file: "src/lib/channel-draft-action.ts",
    expected: "creator.xiaohongshu.com",
    note: "Xiaohongshu assisted draft target",
  },
  {
    file: "src/lib/channel-draft-action.ts",
    expected: "channels.weixin.qq.com",
    note: "WeChat Channels assisted draft target",
  },
  {
    file: "src/lib/first-slice-project.ts",
    expected: 'channels: ["抖音", "小红书"]',
    note: "default project channels match platform material pack direction",
  },
  {
    file: "data/projects.json",
    expected: '"targetChannel": "小红书"',
    note: "persisted sample project includes Xiaohongshu channel",
  },
  {
    file: "../../docs/2026-06-02-ai-cold-start-distribution-compiler-first-vertical-slice-acceptance-spec.md",
    expected: "平台素材包",
    note: "acceptance spec platform material pack target",
  },
];

for (const check of contractChecks) {
  assertContains(check.file, check.expected, check.note);
}

assertNotContains(
  "src/app/projects/[projectId]/assets/page.tsx",
  "connector schema",
  "internal connector schema language on platform material pack page",
);

assertNotContains(
  "data/projects.json",
  '"targetChannel": "LinkedIn"',
  "old persisted LinkedIn sample channel",
);

console.log("platform material standard contract verified");
