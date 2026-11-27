Get-ChildItem 'i:\fruitrabbit_workspace\eggpig_foodpuzzle\assets\foods\food-*.png' | Where-Object { $_.Length -lt 200KB } | Remove-Item -Force
Write-Host "Cleanup done. Only large files (nu-kki'd) remain."
