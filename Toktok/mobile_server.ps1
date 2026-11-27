$port = 7777
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "10.*" -or $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "172.16.*" -or $_.IPAddress -like "172.30.*" } | Sort-Object IPAddress -Descending | Select-Object -First 1).IPAddress
if (!$ip) { $ip = "127.0.0.1" }
$basePath = Resolve-Path "."

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://*:$port/")
try {
    $listener.Start()
}
catch {
    Write-Host "Error starting listener: $_"
    exit
}

Write-Host "--- TOKTOK MOBILE TEST SERVER STARTED ---"
Write-Host "1. Ensure your phone is on the SAME Wi-Fi as this PC."
Write-Host "2. Open the following URL on your phone:"
Write-Host "   http://$($ip):$port/"
Write-Host "----------------------------------"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        Write-Host "$(Get-Date -Format 'HH:mm:ss') - Request: $($request.HttpMethod) $($request.Url.LocalPath)"
        
        $localPath = $request.Url.LocalPath
        if ($localPath -eq "/") { $localPath = "/index.html" }
        $filePath = Join-Path $basePath $localPath
        
        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = switch ($ext) {
                ".html" { "text/html" }
                ".css" { "text/css" }
                ".js" { "application/javascript" }
                ".png" { "image/png" }
                ".jpg" { "image/jpeg" }
                ".webp" { "image/webp" }
                default { "application/octet-stream" }
            }
            $response.ContentType = $mime
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            Write-Host "   -> Success: $mime ($($bytes.Length) bytes)"
        }
        else {
            $response.StatusCode = 404
            Write-Host "   -> Error 404: $filePath not found"
        }
    }
    catch {
        Write-Host "   -> Server Error: $_"
        $response.StatusCode = 500
    }
    finally {
        $response.Close()
    }
}
$listener.Close()
