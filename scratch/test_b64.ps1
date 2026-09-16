# Load base64 image
$b64 = Get-Content "c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום\scratch\bg_base64.txt" -Raw;
Write-Host "Base64 loaded, length: $($b64.Length)";
