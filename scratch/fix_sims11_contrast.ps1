$simFiles = Get-ChildItem -Path "$PSScriptRoot\..\simulations" -Filter "sim_11_*.js"

Write-Host "Found $($simFiles.Count) simulation files for chapter 11:"

$replacements = @{
    'bg-stone-50'    = 'bg-slate-50'
    'bg-stone-100'   = 'bg-slate-100'
    'bg-stone-200'   = 'bg-slate-200'
    'bg-stone-800'   = 'bg-slate-800'
    'bg-stone-900'   = 'bg-slate-900'
    'text-stone-400' = 'text-slate-400'
    'text-stone-500' = 'text-slate-500'
    'text-stone-600' = 'text-slate-600'
    'text-stone-700' = 'text-slate-700'
    'text-stone-800' = 'text-slate-800'
    'text-stone-900' = 'text-slate-900'
    'border-stone-200' = 'border-slate-200'
    'border-stone-300' = 'border-slate-300'
    'border-stone-400' = 'border-slate-400'
    'border-stone-600' = 'border-slate-600'
    'border-stone-700' = 'border-slate-700'
    'border-stone-800' = 'border-slate-800'
    'hover:bg-stone-100' = 'hover:bg-slate-100'
    'hover:bg-stone-200' = 'hover:bg-slate-200'
    'hover:text-stone-800' = 'hover:text-slate-800'
}

foreach ($file in $simFiles) {
    $content = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
    $originalStoneMatches = [regex]::Matches($content, 'stone-').Count
    
    # Generic replacement of stone- to slate-
    $newContent = $content -replace 'stone-', 'slate-'
    $remainingStone = [regex]::Matches($newContent, 'stone-').Count
    
    [System.IO.File]::WriteAllText($file.FullName, $newContent, [System.Text.Encoding]::UTF8)
    Write-Host "File $($file.Name): replaced $originalStoneMatches occurrences of 'stone-', remaining: $remainingStone"
}
