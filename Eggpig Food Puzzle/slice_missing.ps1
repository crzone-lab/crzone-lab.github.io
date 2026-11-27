Add-Type -AssemblyName System.Drawing
$basePath = "i:\fruitrabbit_workspace\eggpig_foodpuzzle\assets\foods"
$gridDir = Join-Path $basePath "grids"

function Crop-One($gridFile, $rows, $cols, $r, $c, $outNum) {
    $filePath = Join-Path $gridDir $gridFile
    if (-not (Test-Path $filePath)) { Write-Host "Not found: $gridFile"; return }
    $img = [Drawing.Image]::FromFile($filePath)
    $cellW = $img.Width / $cols
    $cellH = $img.Height / $rows
    
    $x = [int]($c * $cellW)
    $y = [int]($r * $cellH)
    $w = [int]$cellW
    $h = [int]$cellH
    
    $rect = New-Object Drawing.Rectangle $x, $y, $w, $h
    $bmp = New-Object Drawing.Bitmap $w, $h
    $g = [Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $w, $h), $rect, [Drawing.GraphicsUnit]::Pixel)
    $targetPath = Join-Path $basePath ("food-" + $outNum.ToString("000") + ".png")
    $bmp.Save($targetPath, [Drawing.Imaging.ImageFormat]::Png)
    Write-Host "Saved food-$outNum.png from $gridFile ($r, $c)"
    $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}

Crop-One "grid-temp-01.png" 2 2 1 1 13
Crop-One "grid-temp-02.png" 2 2 1 1 18
Crop-One "grid-temp-03.png" 3 3 2 0 19
Crop-One "grid-temp-03.png" 3 3 2 1 20
