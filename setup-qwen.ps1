[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  LexiFlow 本地 Qwen 大模型一键配置助手 (基于 Ollama)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$ollama = Get-Command ollama -ErrorAction SilentlyContinue
if (-not $ollama) {
    Write-Host "[1/2] 未检测到 Ollama，正在尝试通过 winget 安装 Ollama..." -ForegroundColor Yellow
    winget install -e --id Ollama.Ollama
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "自动安装未完成，已为你打开 Ollama 官网下载页面：https://ollama.com/download" -ForegroundColor Red
        Start-Process "https://ollama.com/download"
        Read-Host "安装完成后按回车退出"
        exit 1
    }
    Write-Host "Ollama 安装完成！请关闭本窗口，重新双击 setup-qwen.bat 拉取 Qwen 模型。" -ForegroundColor Green
    Read-Host "按回车退出"
    exit 0
}

Write-Host "[1/2] 已检测到 Ollama: $($ollama.Source)" -ForegroundColor Green
Write-Host ""
Write-Host "请选择要下载的本地 Qwen 模型："
Write-Host "  1. qwen2.5:7b   (推荐，约 4.7GB，英语教学与雅思批改质量极佳)"
Write-Host "  2. qwen2.5:3b   (轻量极速，约 1.9GB，普通笔记本流畅运行)"
Write-Host "  3. qwen2.5:14b  (高阶旗舰，约 9.0GB，适合 16GB+ 显存/大内存)"
Write-Host ""
$choice = Read-Host "请输入数字 (1/2/3，默认 1)"
switch ($choice) {
    "2" { $model = "qwen2.5:3b" }
    "3" { $model = "qwen2.5:14b" }
    default { $model = "qwen2.5:7b" }
}

Write-Host ""
Write-Host "[2/2] 正在拉取本地模型 $model ..." -ForegroundColor Cyan
ollama pull $model
Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  配置完成！现在双击 start.bat 启动 LexiFlow，" -ForegroundColor Green
Write-Host "  在「AI 外教」页面即可直接连接本地 $model ！" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Read-Host "按回车退出"
