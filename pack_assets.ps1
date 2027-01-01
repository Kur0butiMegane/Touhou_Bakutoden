<#
.SYNOPSIS
  指定フォルダ内のリソース(BGM/SE/画像等)を1つのバイナリパック(assets.pak)と
  マニフェスト(assets.manifest.json)に連結・出力します。
.EXAMPLE
  .\pack_assets.ps1 -InputDir .\audio -OutPak .\assets.pak -OutManifest .\assets.manifest.json
#>
param(
  [string]$InputDir    = ".\assets_src",
  [string]$OutPak      = ".\assets.pak",
  [string]$OutManifest = ".\assets.manifest.json"
)

$ErrorActionPreference = "Stop"

# 拡張子とMIMEタイプの対応表
$mimeMap = @{
  ".mp3"  = "audio/mpeg"
  ".ogg"  = "audio/ogg"
  ".wav"  = "audio/wav"
  ".m4a"  = "audio/mp4"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".json" = "application/json"
  ".txt"  = "text/plain"
}

if (-not (Test-Path -LiteralPath $InputDir)) {
  throw "入力フォルダが見つかりません: $InputDir"
}

$basePath = (Resolve-Path -LiteralPath $InputDir).Path
$files = Get-ChildItem -LiteralPath $basePath -File -Recurse | Sort-Object FullName

if ($files.Count -eq 0) {
  throw "入力フォルダにファイルがありません: $InputDir"
}

$manifest = [ordered]@{}
$offset = [int64]0
$outPakPath = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $OutPak))
$outManPath = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $OutManifest))

$fs = [System.IO.File]::Open($outPakPath, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
try {
  foreach ($f in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
    $fs.Write($bytes, 0, $bytes.Length)

    # 相対パスをスラッシュ区切りでキー化
    $rel = $f.FullName.Substring($basePath.Length).TrimStart('\', '/').Replace('\', '/')
    $ext = $f.Extension.ToLowerInvariant()
    $mime = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { "application/octet-stream" }

    $manifest[$rel] = [ordered]@{
      offset = $offset
      size   = [int64]$bytes.Length
      mime   = $mime
    }
    $offset += $bytes.Length
  }
}
finally {
  $fs.Dispose()
}

# UTF-8 (BOMなし) でJSON出力
$json = $manifest | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($outManPath, $json, [System.Text.UTF8Encoding]::new($false))

Write-Host "完了: $($files.Count) ファイル -> $OutPak ($offset bytes)"
Write-Host "マニフェスト: $OutManifest"
