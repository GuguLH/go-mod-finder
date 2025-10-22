// popup.js

document.addEventListener("DOMContentLoaded", function () {
  // 1 获取所有 DOM 元素 (使用新的 ID)
  const targetGoVersionInput = document.getElementById("targetGoVersion");
  const modulePathInput = document.getElementById("modulePath");
  const searchButton = document.getElementById("searchButton");

  // 结果区域
  const resultSection = document.getElementById("resultSection");
  const loading = document.getElementById("loading");
  const resultContent = document.getElementById("resultContent");
  const errorContent = document.getElementById("errorContent");
  const errorMessageSpan = document.getElementById("errorMessage");

  // 结果详情
  const moduleNameSpan = document.getElementById("moduleName");
  const compatibleVersionSpan = document.getElementById("compatibleVersion");
  const requiredGoVersionSpan = document.getElementById("requiredGoVersion");
  const goGetCommandCode = document.getElementById("goGetCommand");

  // 复制和反馈
  const copyBtn = document.getElementById("copyBtn");
  const versionError = document.getElementById("versionError");
  const toast = document.getElementById("toast");

  let currentCommand = "";

  // 2 验证Go版本输入
  function validateGoVersion(version) {
    // 允许 X.Y 或 X.YY 格式 (例如 1.22 或 1.2)
    const versionPattern = /^\d+\.\d{1,2}$/;
    return versionPattern.test(version);
  }

  // 3 显示Toast提示
  function showToast() {
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 2000);
  }

  // 4 设置和显示结果或错误
  function displayResult(success, message, data = null) {
    // 隐藏所有状态
    loading.classList.add("hidden");
    resultContent.classList.add("hidden");
    errorContent.classList.add("hidden");

    // 显示结果区域
    resultSection.classList.remove("hidden");

    if (success) {
      // 成功：显示结果内容
      moduleNameSpan.textContent = data.modulePath;
      compatibleVersionSpan.textContent = data.compatibleVersion;

      // Go 版本要求（requiredGoVersion）
      // 注意：目前只返回了实际兼容版本的Go要求
      requiredGoVersionSpan.textContent = data.requiredGoVersion || "未指定";

      currentCommand = `go get ${data.modulePath}@${data.compatibleVersion}`;
      goGetCommandCode.textContent = currentCommand;

      // 确保安装命令区显示
      document.querySelector(".card:last-child").classList.remove("hidden");

      resultContent.classList.remove("hidden");
    } else {
      // 失败：显示错误信息
      errorMessageSpan.textContent = message;
      errorContent.classList.remove("hidden");
    }
  }

  // 5 搜索按钮点击事件 (核心逻辑)
  searchButton.addEventListener("click", function () {
    const goVersion = targetGoVersionInput.value.trim();
    const modulePath = modulePathInput.value.trim();

    // 验证 Go 版本
    if (!validateGoVersion(goVersion)) {
      versionError.classList.remove("hidden");
      return;
    } else {
      versionError.classList.add("hidden");
    }

    // 验证模块路径
    if (!modulePath) {
      return;
    }

    // --- 切换到加载状态 ---
    resultSection.classList.remove("hidden");
    loading.classList.remove("hidden");
    resultContent.classList.add("hidden");
    errorContent.classList.add("hidden");

    // 6 调用 background.js 进行实际查找
    chrome.runtime.sendMessage(
      {
        action: "findCompatibleVersion",
        modulePath: modulePath,
        targetGoVersion: goVersion,
      },
      (response) => {
        // 检查是否有响应,可能来自错误或权限问题
        if (!response) {
          displayResult(
            false,
            "查找服务无响应，请确保 Background Script 正常运行"
          );
          return;
        }

        if (response.compatibleVersion) {
          // 成功
          displayResult(true, response.message, {
            modulePath: modulePath,
            compatibleVersion: response.compatibleVersion,
            requiredGoVersion: response.requiredGoVersion,
          });
        } else {
          // 失败
          displayResult(false, response.message);
        }
      }
    );
  });

  // 7 复制按钮点击事件
  copyBtn.addEventListener("click", function () {
    const command = goGetCommandCode.textContent;
    if (command) {
      navigator.clipboard
        .writeText(command)
        .then(() => {
          showToast(); // 显示Toast提示
        })
        .catch((err) => {
          console.error("复制失败:", err);
          alert("复制失败,请手动复制");
        });
    }
  });

  // 8 输入验证
  targetGoVersionInput.addEventListener("input", function () {
    if (validateGoVersion(this.value.trim())) {
      versionError.classList.add("hidden");
    }
  });
});
