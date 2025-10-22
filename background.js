// background.js
// 核心逻辑：版本查找、排序和 go.mod 解析

/**
 * 根据 Chrome 的 UI 语言动态选择 Go Proxy URL
 * 目前仅区分中国大陆和非中国大陆 (基于语言设置)
 */
function getGoProxyUrl() {
  // 获取 UI 语言: "zh-CN", "en-US"
  const uiLanguage = chrome.i18n.getUILanguage();

  // 检查是否为中文 (或特定地区如中国大陆)
  if (uiLanguage.startsWith("zh")) {
    console.log("[DEBUG] 使用中国 Go 代理 (goproxy.cn)");
    return "https://goproxy.cn"; // 中国 Go 代理
  } else {
    console.log("[DEBUG] 使用默认 Go 代理 (proxy.golang.org)");
    return "https://proxy.golang.org";
  }
}

/**
 * 语义化版本比较函数 (vX.Y.Z)返回 1 (a > b), -1 (a < b), 0 (a = b)
 */
function compareVersions(a, b) {
  // 移除前缀 'v'
  const cleanA = a.startsWith("v") ? a.substring(1) : a;
  const cleanB = b.startsWith("v") ? b.substring(1) : b;

  // 将版本号分割为数字数组进行比较
  const partsA = cleanA.split(".").map(Number);
  const partsB = cleanB.split(".").map(Number);

  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const numA = partsA[i] || 0;
    const numB = partsB[i] || 0;

    if (numA > numB) return 1;
    if (numA < numB) return -1;
  }
  return 0;
}

/**
 * 检查 go.mod 内容,提取 'go' 版本要求
 */
function extractRequiredGoVersion(modContent) {
  // 使用正则表达式查找 "go X.Y" 或 "go X.Y.Z"
  const match = modContent.match(/go\s+([0-9]+\.[0-9]+(\.[0-9]+)?)/);
  if (match && match[1]) {
    return match[1]; // 返回 "1.23"
  }
  return null;
}

/**
 * 将版本字符串 (e.g., "1.22") 转换为数字 (122)
 */
function goVersionToInt(v) {
  if (!v) return 0;
  // 移除可能的 "go" 前缀
  v = v.startsWith("go") ? v.substring(2).trim() : v;

  const parts = v.split(".").map(Number);
  if (parts.length < 2) return 0;

  // 只取主版本和次版本
  return parts[0] * 100 + parts[1];
}

/**
 * 从 Go Proxy 获取所有版本，并从新到旧排序
 */
async function getModuleVersions(modulePath) {
  const go_proxy_url = getGoProxyUrl();
  const listUrl = `${go_proxy_url}/${modulePath}/@v/list`;
  const response = await fetch(listUrl);
  if (!response.ok) {
    // 增加错误信息的可读性，方便调试
    let errorText = await response.text().catch(() => response.statusText);
    throw new Error(`未查询到相关模块,请检查模块路径`);
  }

  const text = await response.text();
  // 过滤掉空行和非语义化版本 (如伪版本或预发布版本)
  const versions = text
    .trim()
    .split("\n")
    .filter((v) => v.startsWith("v") && !v.includes("-"));

  // 排序：使用 compareVersions 函数确保是降序 (从最新到最旧)
  versions.sort((a, b) => compareVersions(b, a));

  return versions;
}

/**
 * 从 Go Proxy 获取 go.mod 内容
 */
async function getGoModContent(modulePath, version) {
  const go_proxy_url = getGoProxyUrl();
  const modUrl = `${go_proxy_url}/${modulePath}/@v/${version}.mod`;
  const response = await fetch(modUrl);
  if (!response.ok) {
    console.warn(
      `[DEBUG] 无法获取 ${modulePath}@${version}.mod: ${response.status}`
    );
    return null; // 无法获取 go.mod，跳过此版本
  }
  return response.text();
}

/**
 * 核心查找逻辑，由 popup.js 调用
 */
async function findCompatibleVersion(modulePath, targetGoVersion) {
  const targetGoInt = goVersionToInt(targetGoVersion);
  if (targetGoInt === 0) {
    return {
      compatibleVersion: null,
      message: "本地 Go 版本格式错误，请使用 X.Y 格式 (例如 1.22)",
    };
  }

  try {
    const versions = await getModuleVersions(modulePath); // 已经排序 (从新到旧)

    for (const version of versions) {
      const modContent = await getGoModContent(modulePath, version);

      if (!modContent) {
        continue;
      }

      const requiredGoVersion = extractRequiredGoVersion(modContent);
      const requiredGoInt = goVersionToInt(requiredGoVersion);

      // 1 如果未声明 go 版本,视为兼容（保守处理）
      if (requiredGoInt === 0) {
        console.log(`[DEBUG] 版本 ${version} 未声明 Go 版本，视为兼容`);
        return {
          compatibleVersion: version,
          requiredGoVersion: requiredGoVersion || "N/A", // 添加 requiredGoVersion 字段
          message: `兼容的最新依赖版本是 ${version} (Go 最小要求未指定)`,
        };
      }

      // 2 核心比较:本地版本 >= 依赖要求
      if (targetGoInt >= requiredGoInt) {
        console.log(
          `[DEBUG] 找到兼容版本 ${version}: 依赖要求 ${requiredGoVersion}，本地版本 ${targetGoVersion}`
        );
        return {
          compatibleVersion: version,
          requiredGoVersion: requiredGoVersion, // 添加 requiredGoVersion 字段
          message: `与本地 Go 版本 ${targetGoVersion} 兼容的最新依赖版本是 ${version}`,
        };
      }

      console.log(
        `[DEBUG] 版本 ${version} 不兼容: 依赖要求 ${requiredGoVersion},本地版本 ${targetGoVersion}`
      );
    }

    return {
      compatibleVersion: null,
      message: `未找到与本地 Go 版本 ${targetGoVersion} 兼容的依赖版本`,
    };
  } catch (error) {
    console.error("查找过程中发生错误:", error);
    return { compatibleVersion: null, message: `查找失败: ${error.message}` };
  }
}

// 监听来自 popup.js 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "findCompatibleVersion") {
    findCompatibleVersion(request.modulePath, request.targetGoVersion)
      .then(sendResponse)
      .catch((error) => {
        // 确保即使出现意外错误也能发送响应
        sendResponse({
          compatibleVersion: null,
          message: `意外错误: ${error.message}`,
        });
      });

    // 必须返回 true 来表示我们正在异步处理 sendResponse
    return true;
  }
});
