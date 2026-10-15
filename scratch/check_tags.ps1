$files = @('exam_prep.html', 'chapter_10.html', 'chapter_11.html', 'chapter_2.html', 'index.html')
foreach ($f in $files) {
    if (Test-Path $f) {
        $text = [System.IO.File]::ReadAllText((Resolve-Path $f))
        $dOpen = ([regex]::Matches($text, '<div\b')).Count
        $dClose = ([regex]::Matches($text, '</div>')).Count
        $sOpen = ([regex]::Matches($text, '<section\b')).Count
        $sClose = ([regex]::Matches($text, '</section>')).Count
        $detOpen = ([regex]::Matches($text, '<details\b')).Count
        $detClose = ([regex]::Matches($text, '</details>')).Count
        Write-Output "$f : div $dOpen/$dClose, sec $sOpen/$sClose, det $detOpen/$detClose"
    }
}
