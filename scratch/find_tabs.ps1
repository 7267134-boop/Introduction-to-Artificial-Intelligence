$filePath = ".\chapter_9.html"
$lines = [System.IO.File]::ReadAllLines($filePath, [System.Text.Encoding]::UTF8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line.Contains('id="tab-') -or $line.Contains('id="repo-open-tab-') -or $line.Contains('id="repo-mcq-tab-')) {
        [Console]::WriteLine("Line " + ($i + 1) + ": " + $line.Trim())
    }
}
