# Genera las imagenes derivadas de public/invitacion.jpg. Ejecutar cada vez que cambie la invitacion:
#   npm run imagenes
#   - og-invitacion.jpg     1200x630, vista previa de WhatsApp
#   - apple-touch-icon.png  180x180, icono al agregar la pagina al inicio del iPhone
# (Sin tildes a proposito: Windows PowerShell 5.1 lee los .ps1 sin BOM como ANSI.)
param(
  [string]$PublicDir = (Join-Path (Split-Path $PSScriptRoot -Parent) 'public'),
  # Centro y lado del recorte del icono, como fraccion de la invitacion (gatito naranja).
  [double]$IconX = 0.505,
  [double]$IconY = 0.455,
  [double]$IconSide = 0.32
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function New-Canvas([int]$w, [int]$h) {
  $bitmap = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.SmoothingMode = 'AntiAlias'
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.Clear([System.Drawing.Color]::FromArgb(255, 255, 241, 245))
  return @{ Bitmap = $bitmap; G = $g }
}

$src = [System.Drawing.Image]::FromFile((Join-Path $PublicDir 'invitacion.jpg'))
try {
  # --- Vista previa de WhatsApp: invitacion completa centrada sobre fondo a cuadros ---
  $og = New-Canvas 1200 630
  $stripe = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(30, 248, 88, 143))
  for ($x = 0; $x -lt 1200; $x += 48) { $og.G.FillRectangle($stripe, $x, 0, 24, 630) }
  for ($y = 0; $y -lt 630; $y += 48) { $og.G.FillRectangle($stripe, 0, $y, 1200, 24) }
  $h = 590; $w = [int]($src.Width * $h / $src.Height); $x = [int]((1200 - $w) / 2); $y = 20
  $og.G.FillRectangle([System.Drawing.Brushes]::White, $x - 8, $y - 8, $w + 16, $h + 16)
  $og.G.DrawImage($src, $x, $y, $w, $h)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $quality = New-Object System.Drawing.Imaging.EncoderParameters 1
  $quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]82)
  $og.Bitmap.Save((Join-Path $PublicDir 'og-invitacion.jpg'), $codec, $quality)
  $og.G.Dispose(); $og.Bitmap.Dispose()

  # --- Icono de iPhone ---
  $icon = New-Canvas 180 180
  $side = [int]($src.Width * $IconSide)
  $crop = New-Object System.Drawing.Rectangle ([int]($src.Width * $IconX - $side / 2)), ([int]($src.Height * $IconY - $side / 2)), $side, $side
  $target = New-Object System.Drawing.Rectangle 0, 0, 180, 180
  $icon.G.DrawImage($src, $target, $crop, [System.Drawing.GraphicsUnit]::Pixel)
  $icon.Bitmap.Save((Join-Path $PublicDir 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $icon.G.Dispose(); $icon.Bitmap.Dispose()
}
finally {
  $src.Dispose()
}
Get-ChildItem $PublicDir | Select-Object Name, Length
