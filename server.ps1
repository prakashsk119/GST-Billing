$port = 8080
$prefix = "http://localhost:$port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host "Server running at $prefix"
    Write-Host "Serving files from $PSScriptRoot"
} catch {
    Write-Host "Failed to bind to ${prefix}: $_"
    exit 1
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".svg"  = "image/svg+xml"
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $path = $request.Url.LocalPath
        if ($path -eq "/" -or [string]::IsNullOrEmpty($path)) {
            $path = "/index.html"
        }

        # API: /api/send-otp
        if ($path -eq "/api/send-otp") {
            $response.AddHeader("Access-Control-Allow-Origin", "*")
            $response.AddHeader("Access-Control-Allow-Methods", "POST, OPTIONS, GET")
            $response.AddHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")

            if ($request.HttpMethod -eq "OPTIONS") {
                $response.StatusCode = 200
                $response.Close()
                continue
            }

            $reader = New-Object System.IO.StreamReader($request.InputStream, [System.Text.Encoding]::UTF8)
            $rawBody = $reader.ReadToEnd()
            $body = $null
            try {
                $body = $rawBody | ConvertFrom-Json
            } catch {}

            $target = if ($body -and $body.target) { [string]$body.target } elseif ($body -and $body.email) { [string]$body.email } elseif ($body -and $body.phone) { [string]$body.phone } else { "" }
            $target = $target.Trim()
            $code = if ($body -and $body.code) { [string]$body.code } else { "" }
            $provider = if ($body -and $body.provider) { [string]$body.provider } else { "simulation" }
            $apiKey = if ($body -and $body.apiKey) { [string]$body.apiKey } else { "" }
            $isEmail = ($body -and $body.isEmail -eq $true) -or ($target -match '@')

            $resultObj = @{
                ok = $false
                target = $target
                code = $code
                provider = $provider
                timestamp = (Get-Date).ToString("o")
            }

            if ([string]::IsNullOrWhiteSpace($target) -or [string]::IsNullOrWhiteSpace($code)) {
                $resultObj.error = "MISSING_PARAMS"
                $resultObj.message = "Missing destination or OTP code."
            } elseif ($isEmail) {
                $resendKey = if (-not [string]::IsNullOrEmpty($apiKey) -and $apiKey.StartsWith("re_")) { $apiKey } elseif ($env:RESEND_API_KEY) { $env:RESEND_API_KEY } else { "" }
                if (-not [string]::IsNullOrEmpty($resendKey)) {
                    try {
                        $emailHeaders = @{
                            "Authorization" = "Bearer $resendKey"
                            "Content-Type" = "application/json"
                        }
                        $emailPayload = @{
                            from = "GST Billing <onboarding@resend.dev>"
                            to = @($target)
                            subject = "Your GST Billing Verification Code: $code"
                            html = "<div style='font-family:sans-serif;padding:20px;max-width:500px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;'><h2 style='color:#0f172a;margin-bottom:8px;'>GST Billing Verification</h2><p style='color:#475569;font-size:14px;'>Your 6-digit OTP verification code is:</p><div style='font-size:32px;font-weight:bold;letter-spacing:6px;color:#d97706;padding:12px;background:#fef3c7;border-radius:8px;text-align:center;margin:16px 0;'>$code</div><p style='color:#64748b;font-size:12px;'>This code is valid for 5 minutes.</p></div>"
                        } | ConvertTo-Json -Depth 4
                        $emailResp = Invoke-RestMethod -Uri "https://api.resend.com/emails" -Method Post -Headers $emailHeaders -Body $emailPayload -TimeoutSec 10
                        if ($emailResp -and $emailResp.id) {
                            $resultObj.ok = $true
                            $resultObj.provider = "resend"
                            $resultObj.emailResponse = $emailResp
                            $resultObj.message = "OTP email dispatched to $target"
                        } else {
                            $resultObj.ok = $false
                            $resultObj.error = "EMAIL_DISPATCH_FAILED"
                            $resultObj.message = "Email provider did not return a message ID."
                        }
                    } catch {
                        $errMsg = $_.Exception.Message
                        if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $errMsg = $_.ErrorDetails.Message }
                        $resultObj.ok = $false
                        $resultObj.error = "EMAIL_DISPATCH_FAILED"
                        $resultObj.message = "Email dispatch failed: $errMsg"
                    }
                } else {
                    $resultObj.ok = $false
                    $resultObj.error = "NO_EMAIL_GATEWAY"
                    $resultObj.message = "No email gateway (RESEND_API_KEY) configured."
                }
            } elseif ($provider -eq "fast2sms" -and -not [string]::IsNullOrEmpty($apiKey)) {
                $cleanPhone = ($target -replace '[^0-9]', '')
                if ($cleanPhone.Length -eq 12 -and $cleanPhone.StartsWith("91")) { $cleanPhone = $cleanPhone.Substring(2) }
                elseif ($cleanPhone.Length -eq 11 -and $cleanPhone.StartsWith("0")) { $cleanPhone = $cleanPhone.Substring(1) }

                if ($cleanPhone.Length -ne 10) {
                    $resultObj.ok = $false
                    $resultObj.error = "INVALID_PHONE"
                    $resultObj.message = "Invalid 10-digit Indian mobile number."
                } else {
                    try {
                        $headers = @{
                            "authorization" = $apiKey
                            "Content-Type" = "application/json"
                        }
                        $payload = @{
                            route = "otp"
                            variables_values = $code
                            numbers = $cleanPhone
                        } | ConvertTo-Json

                        $smsResp = Invoke-RestMethod -Uri "https://www.fast2sms.com/dev/bulkV2" -Method Post -Headers $headers -Body $payload -TimeoutSec 10
                        $resultObj.smsResponse = $smsResp
                        if ($smsResp -and $smsResp.return -eq $true) {
                            $resultObj.ok = $true
                            $resultObj.message = "Real SMS dispatched to +91 $cleanPhone via Fast2SMS"
                        } else {
                            $respMsg = if ($smsResp -and $smsResp.message) {
                                if ($smsResp.message -is [System.Array]) { ($smsResp.message -join "; ") } else { [string]$smsResp.message }
                            } else { "Fast2SMS rejected the OTP request." }
                            $resultObj.ok = $false
                            $resultObj.error = "FAST2SMS_REJECTED"
                            $resultObj.message = "Fast2SMS error: $respMsg"
                        }
                    } catch {
                        $detailMsg = $_.Exception.Message
                        if ($_.ErrorDetails -and $_.ErrorDetails.Message) {
                            try {
                                $errJson = $_.ErrorDetails.Message | ConvertFrom-Json
                                if ($errJson -and $errJson.message) {
                                    $detailMsg = if ($errJson.message -is [System.Array]) { ($errJson.message -join "; ") } else { [string]$errJson.message }
                                } else {
                                    $detailMsg = $_.ErrorDetails.Message
                                }
                            } catch {
                                $detailMsg = $_.ErrorDetails.Message
                            }
                        }
                        $resultObj.ok = $false
                        $resultObj.error = "FAST2SMS_FAILED"
                        $resultObj.message = "Fast2SMS dispatch failed: $detailMsg"
                    }
                }
            } else {
                $resultObj.ok = $false
                $resultObj.error = "NO_LIVE_GATEWAY"
                $resultObj.message = "No active SMS gateway credentials provided."
            }

            $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes(($resultObj | ConvertTo-Json -Depth 4))
            $response.ContentType = "application/json; charset=utf-8"
            $response.ContentLength64 = $jsonBytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
            $response.Close()
            continue
        }

        # sanitize path
        $cleanPath = $path.TrimStart('/').Replace('/', '\')
        $fullPath = Join-Path $PSScriptRoot $cleanPath

        if (Test-Path $fullPath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
            $mime = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            
            $response.ContentType = $mime
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.AddHeader("Cache-Control", "no-cache, no-store, must-revalidate")
            $response.AddHeader("Pragma", "no-cache")
            $response.AddHeader("Expires", "0")
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $notFoundBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.StatusCode = 404
            $response.ContentType = "text/plain"
            $response.ContentLength64 = $notFoundBytes.Length
            $response.OutputStream.Write($notFoundBytes, 0, $notFoundBytes.Length)
        }
        $response.Close()
    } catch {
        # continue loop
    }
}
