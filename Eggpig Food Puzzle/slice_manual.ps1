Add-Type -AssemblyName System.Drawing
$basePath = "i:\fruitrabbit_workspace\eggpig_foodpuzzle\assets\foods"
$gridDir = Join-Path $basePath "grids"

function Slice-Manual($name, $rows, $cols, $start, $count, $hOffset, $vOffset, $gapV) {
    Write-Host "Manual Slicing $name..."
    $path = Join-Path $gridDir $name
    if (-not (Test-Path $path)) { return }
    $img = [Drawing.Image]::FromFile($path)
    
    $usableW = $img.Width - ($hOffset * 2)
    $usableH = $img.Height - $vOffset
    $cellW = $usableW / $cols
    $cellH = $usableH / $rows
    
    $found = 0
    for ($r = 0; $r -lt $rows; $r++) {
        for ($c = 0; $c -lt $cols; $c++) {
            if ($found -ge $count) { break }
            $idx = $start + $found
            $target = Join-Path $basePath ("food-" + $idx.ToString("000") + ".png")
            
            # Skip user files (> 500KB)
            if (Test-Path $target) {
                if ((Get-Item $target).Length -gt 500KB) { $found++; continue }
            }
            
            # Crop middle part of the cell, avoiding the caption at the bottom
            $w = [int]($cellW * 0.8)
            $h = [int]($cellH * 0.7)
            $x = [int]($hOffset + $c * $cellW + ($cellW - $w)/2)
            $y = [int]($vOffset + $r * $cellH + ($cellH - $h)/3) # Higher bias
            
            $rect = New-Object Drawing.Rectangle $x, $y, $w, $h
            $bmp = New-Object Drawing.Bitmap $w, $h
            $g = [Drawing.Graphics]::FromImage($bmp)
            $g.Clear([Drawing.Color]::White)
            $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $w, $h), $rect, [Drawing.GraphicsUnit]::Pixel)
            $bmp.Save($target, [Drawing.Imaging.ImageFormat]::Png)
            $g.Dispose(); $bmp.Dispose()
            $found++
        }
    }
    $img.Dispose()
}

# Apply to all grids with specific offsets
Slice-Manual "grid-01.png" 4 3 1 11 20 50 0
Slice-Manual "grid-02.png" 4 3 22 10 50 50 0
Slice-Manual "grid-03.png" 4 3 32 10 50 50 0
Slice-Manual "grid-04.png" 4 3 42 10 50 50 0
Slice-Manual "grid-05.png" 3 3 52 9 80 150 0
Slice-Manual "grid-06.png" 3 3 62 9 80 150 0
Slice-Manual "grid-07.png" 3 3 72 9 80 150 0
Slice-Manual "grid-08.png" 3 3 82 9 80 150 0
Slice-Manual "grid-09.png" 3 3 92 9 80 200 0
