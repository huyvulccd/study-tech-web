$ErrorActionPreference = 'Stop'
$env:GIT_TERMINAL_PROMPT = '0'
$env:GCM_INTERACTIVE = 'Never'
$projectRoot = Split-Path -Parent $PSScriptRoot
$repoName = 'study-tech-web'
$ownerName = 'huyvulccd'
$repoDescription = 'Published website from huyvulccd/study-tech. Static deployment files only.'

& node (Join-Path $PSScriptRoot 'prepare-static.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Static build failed.' }

# GCM supplies the existing GitHub connection. Keep credentials in process memory.
$credentialLines = @('protocol=https', 'host=github.com', '') | git credential fill
if ($LASTEXITCODE -ne 0) { throw 'GitHub authentication unavailable.' }
$credentialValues = @{}
foreach ($credentialLine in $credentialLines) {
  if ($credentialLine -match '^([^=]+)=(.*)$') { $credentialValues[$matches[1]] = $matches[2] }
}
$githubApiHeaders = @{ Authorization = 'Bearer ' + $credentialValues['password']; Accept = 'application/vnd.github+json'; 'X-GitHub-Api-Version' = '2022-11-28' }
$repositoryApi = "https://api.github.com/repos/$ownerName/$repoName"
$repository = $null
try { $repository = Invoke-RestMethod -Uri $repositoryApi -Headers $githubApiHeaders }
catch { if ([int]$_.Exception.Response.StatusCode -ne 404) { throw } }
if (-not $repository) {
  $repoBody = @{ name = $repoName; description = $repoDescription; private = $false; auto_init = $false } | ConvertTo-Json
  $repository = Invoke-RestMethod -Method Post -Uri 'https://api.github.com/user/repos' -Headers $githubApiHeaders -ContentType 'application/json' -Body $repoBody
}
if ($repository.full_name -ne "$ownerName/$repoName" -or $repository.private -or $repository.description -ne $repoDescription) {
  throw 'The destination repository does not match this public deployment. No files were pushed.'
}

$publishFolder = Join-Path ([IO.Path]::GetTempPath()) ('study-tech-pages-' + [Guid]::NewGuid().ToString('N'))
& git clone --quiet $repository.clone_url $publishFolder
if ($LASTEXITCODE -ne 0) { throw 'Could not open the deployment repository.' }
if (-not $repository.default_branch -or $repository.size -eq 0) { & git -C $publishFolder checkout -q -B main }

# Remove retired AI assets from the publication, including their download URL.
foreach ($retiredAsset in @('interview-core.js', 'interview-ai.js', 'interview.js', 'downloads/gemini-bridge.cjs')) {
  $retiredPath = Join-Path $publishFolder $retiredAsset
  if (Test-Path -LiteralPath $retiredPath -PathType Leaf) { Remove-Item -LiteralPath $retiredPath }
}

$outputRoot = (Resolve-Path -LiteralPath (Join-Path $projectRoot 'dist')).Path
foreach ($asset in Get-ChildItem -LiteralPath $outputRoot -Recurse -File) {
  $relativeAsset = $asset.FullName.Substring($outputRoot.Length + 1).Replace('\', '/')
  if ($relativeAsset -notmatch '^(index\.html|styles\.css|app\.js|notes\.js|debate\.js|\.nojekyll|content/[a-z-]+\.js)$') {
    throw "Unexpected publication file: $relativeAsset"
  }
  $destination = Join-Path $publishFolder $relativeAsset
  [IO.Directory]::CreateDirectory((Split-Path -Parent $destination)) | Out-Null
  Copy-Item -LiteralPath $asset.FullName -Destination $destination
}
$authorName = & git -C $projectRoot config user.name
$authorEmail = & git -C $projectRoot config user.email
if (-not $authorName -or -not $authorEmail) { throw 'Git author identity missing.' }
& git -C $publishFolder config user.name $authorName
& git -C $publishFolder config user.email $authorEmail
& git -C $publishFolder add --all
& git -C $publishFolder diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
  & git -C $publishFolder commit --quiet -m 'Publish study notebook with copyable debate prompts'
  if ($LASTEXITCODE -ne 0) { throw 'Publication commit failed.' }
}
& git -C $publishFolder push --quiet origin HEAD:main
if ($LASTEXITCODE -ne 0) { throw 'Publication push failed.' }

$pages = $null
try { $pages = Invoke-RestMethod -Uri "$repositoryApi/pages" -Headers $githubApiHeaders }
catch { if ([int]$_.Exception.Response.StatusCode -ne 404) { throw } }
if (-not $pages) {
  $pages = Invoke-RestMethod -Method Post -Uri "$repositoryApi/pages" -Headers $githubApiHeaders -ContentType 'application/json' -Body '{"source":{"branch":"main","path":"/"},"build_type":"legacy"}'
}
if ($pages.source.branch -ne 'main' -or $pages.source.path -ne '/') { throw 'Unexpected GitHub Pages publishing source.' }
@{ repository = $repository.html_url; url = $pages.html_url; status = $pages.status; checkout = $publishFolder } | ConvertTo-Json
