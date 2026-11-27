Add-Type -AssemblyName System.Drawing
$basePath = "i:\fruitrabbit_workspace\eggpig_foodpuzzle\assets\foods"
$gridDir = Join-Path $basePath "grids"
$outDir = Join-Path $basePath "individual_raw"
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir }

function Slice-Grid($fileName, $rows, $cols, $startIndex, $count, $headerOffset = 0) {
    Write-Host "Re-Slicing $fileName with precise padding..."
    $filePath = Join-Path $gridDir $fileName
    if (-not (Test-Path $filePath)) { return }
    $img = [Drawing.Image]::FromFile($filePath)
    
    # Calculate cell size excluding header
    $usableH = $img.Height - ($img.Height * $headerOffset)
    $cellW = $img.Width / $cols
    $cellH = $usableH / $rows
    $yBase = $img.Height * $headerOffset
    
    $found = 0
    for ($r = 0; $r -lt $rows; $r++) {
        for ($c = 0; $c -lt $cols; $c++) {
            if ($found -ge $count) { break }
            $idx = $startIndex + $found
            $targetPath = Join-Path $basePath ("food-" + $idx.ToString("000") + ".png")
            
            # Skip if already exists as a HIGH QUALITY file (user's work)
            # Check size: If > 500KB, it's likely the user's high-res asset
            $skip = $false
            if (Test-Path $targetPath) {
                $f = Get-Item $targetPath
                if ($f.Length -gt 500KB) { $skip = $true }
            }
            
            if ($skip) {
                Write-Host "Skipping food-$idx (High-res asset detected)"
            } else {
                # Center-crop to avoid labels
                $w = [int]($cellW * 0.85)
                $h = [int]($cellH * 0.75) # Higher to avoid label below
                $x = [int]($c * $cellW + ($cellW - $w)/2)
                $y = [int]($yBase + $r * $cellH + ($cellH - $h)/4) # Bias towards top
                
                $rect = New-Object Drawing.Rectangle $x, $y, $w, $h
                $bmp = New-Object Drawing.Bitmap $w, $h
                $g = [Drawing.Graphics]::FromImage($bmp)
                $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
                $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $g.Clear([Drawing.Color]::White)
                $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $w, $h), $rect, [Drawing.GraphicsUnit]::Pixel)
                $bmp.Save($targetPath, [Drawing.Imaging.ImageFormat]::Png)
                $g.Dispose()
                $bmp.Dispose()
            }
            $found++
        }
        if ($found -ge $count) { break }
    }
    $img.Dispose()
}

# Grid definitions with guessed offsets
Slice-Grid "grid-01.png" 4 3 1 11 0
Slice-Grid "grid-02.png" 3 4 22 10 0.05
Slice-Grid "grid-03.png" 3 4 32 10 0.05
Slice-Grid "grid-04.png" 3 3 42 9 0.1
Slice-Grid "grid-05.png" 3 3 52 9 0.1
Slice-Grid "grid-06.png" 3 3 62 9 0.1
Slice-Grid "grid-07.png" 3 3 72 9 0.1
Slice-Grid "grid-08.png" 3 3 82 9 0.1
Slice-Grid "grid-09.png" 3 3 92 9 0.15 # Header in World Gourmet Batch 10
