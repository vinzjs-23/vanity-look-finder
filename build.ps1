# Builds index.html from src/ so the app stays a single offline file.
# Run from the repo root:  powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$utf8 = New-Object Text.UTF8Encoding $false
function Read-Text($p) { [IO.File]::ReadAllText((Join-Path $root $p), $utf8) }

# Design tokens from Open Props (MIT)
$props = ("sizes", "shadows", "easings", "borders" | ForEach-Object { Read-Text "vendor/open-props/$_.min.css" }) -join "`n"

# Fonts (SIL OFL 1.1), embedded as base64
function Get-FontFace($family, $file, $weights) {
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root "vendor/fonts/$file")))
  "@font-face{font-family:'$family';font-style:normal;font-weight:$weights;font-display:swap;src:url(data:font/woff2;base64,$b64) format('woff2');}"
}
$fonts = (Get-FontFace "Inter" "inter-latin.woff2" "400 700") + "`n" + (Get-FontFace "Plus Jakarta Sans" "plusjakartasans-latin.woff2" "600 800")

# Sample photos from images/*.jpg
$photos = (Get-ChildItem (Join-Path $root "images") -Filter *.jpg | Sort-Object Name | ForEach-Object {
  "  $($_.BaseName): `"data:image/jpeg;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)))`""
}) -join ",`n"

$html = Read-Text "src/app.html"
$html = $html.Replace("/*__OPEN_PROPS__*/", $props).Replace("/*__FONTS__*/", $fonts)
$html = $html.Replace("/*__PHOTOS__*/", "{`n$photos`n}").Replace("/*__LOOKS__*/", (Read-Text "src/looks.js"))
foreach ($m in "__OPEN_PROPS__", "__FONTS__", "__PHOTOS__", "__LOOKS__") { if ($html.Contains($m)) { throw "Placeholder $m was not replaced" } }
[IO.File]::WriteAllText((Join-Path $root "index.html"), $html, $utf8)
"Built index.html ({0:N0} KB)" -f ((Get-Item (Join-Path $root "index.html")).Length / 1KB)
