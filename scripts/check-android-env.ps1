$ErrorActionPreference = "Stop"

function Write-Status {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
}

Write-Status "--- Android Environment Check ---" "Cyan"

# 1. OS Architecture
$osArch = (Get-WmiObject Win32_OperatingSystem).OSArchitecture
Write-Status "OS Architecture: $osArch" "Gray"

# 2. Check Environment Variables
$env:ANDROID_HOME = [System.Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User')
if (-not $env:ANDROID_HOME) {
    $env:ANDROID_HOME = [System.Environment]::GetEnvironmentVariable('ANDROID_HOME', 'Machine')
}
$env:ANDROID_SDK_ROOT = [System.Environment]::GetEnvironmentVariable('ANDROID_SDK_ROOT', 'User')
if (-not $env:ANDROID_SDK_ROOT) {
    $env:ANDROID_SDK_ROOT = [System.Environment]::GetEnvironmentVariable('ANDROID_SDK_ROOT', 'Machine')
}

Write-Status "ANDROID_HOME: $env:ANDROID_HOME" "Gray"
Write-Status "ANDROID_SDK_ROOT: $env:ANDROID_SDK_ROOT" "Gray"

# 3. Check for ADB
$adbCommand = Get-Command adb -ErrorAction SilentlyContinue
if ($adbCommand) {
    Write-Status "ADB Found: $($adbCommand.Source)" "Green"
    & adb --version
} else {
    Write-Status "ADB NOT FOUND in PATH" "Yellow"
}

# 4. Search for SDK
$sdkPath = $null
if ($env:ANDROID_HOME -and (Test-Path $env:ANDROID_HOME)) {
    $sdkPath = $env:ANDROID_HOME
} elseif ($env:ANDROID_SDK_ROOT -and (Test-Path $env:ANDROID_SDK_ROOT)) {
    $sdkPath = $env:ANDROID_SDK_ROOT
} else {
    $commonPaths = @(
        "$env:LOCALAPPDATA\Android\Sdk",
        "C:\Android\Sdk",
        "C:\Program Files (x86)\Android\android-sdk"
    )
    
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $sdkPath = $path
            Write-Status "Found SDK at common location: $sdkPath" "Green"
            break
        }
    }
}

if (-not $sdkPath) {
    Write-Status "CRITICAL: Android SDK not found in common locations." "Red"
    Write-Status "Please install Android Studio or Command Line Tools." "Red"
    exit 1
}

# 5. Auto-fix Environment Variables
if (-not $env:ANDROID_HOME) {
    Write-Status "Setting ANDROID_HOME to $sdkPath..." "Yellow"
    [System.Environment]::SetEnvironmentVariable('ANDROID_HOME', $sdkPath, 'User')
    $env:ANDROID_HOME = $sdkPath
    Write-Status "ANDROID_HOME set. Restart terminal to apply." "Green"
}

if (-not $env:ANDROID_SDK_ROOT) {
    Write-Status "Setting ANDROID_SDK_ROOT to $sdkPath..." "Yellow"
    [System.Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT', $sdkPath, 'User')
    $env:ANDROID_SDK_ROOT = $sdkPath
    Write-Status "ANDROID_SDK_ROOT set. Restart terminal to apply." "Green"
}

# 6. Check Platform Tools
$platformToolsPath = Join-Path $sdkPath "platform-tools"
$adbPath = Join-Path $platformToolsPath "adb.exe"

if (Test-Path $adbPath) {
    Write-Status "adb.exe found at $adbPath" "Green"
    
    # Check if in PATH
    if ("$env:PATH" -notlike "*$platformToolsPath*") {
        Write-Status "Adding platform-tools to PATH..." "Yellow"
        $currentPath = [System.Environment]::GetEnvironmentVariable('PATH', 'User')
        $newPath = "$currentPath;$platformToolsPath"
        [System.Environment]::SetEnvironmentVariable('PATH', $newPath, 'User')
        Write-Status "PATH updated. PLEASE RESTART YOUR TERMINAL." "Magenta"
    } else {
        Write-Status "platform-tools is already in PATH." "Green"
    }
} else {
    Write-Status "platform-tools folder missing or empty at $platformToolsPath" "Red"
    
    $sdkManager = Get-Command sdkmanager -ErrorAction SilentlyContinue
    if ($sdkManager) {
        Write-Status "Attempting to install platform-tools via sdkmanager..." "Yellow"
        & sdkmanager "platform-tools"
    } else {
        Write-Status "ACTION REQUIRED: Download platform-tools manually." "Red"
        Write-Status "Download: https://developer.android.com/studio/releases/platform-tools" "White"
        Write-Status "Extract to: $sdkPath" "White"
    }
    exit 1
}

# 7. Check Java (JDK)
Write-Status "`n--- Java Environment Check ---" "Cyan"
$env:JAVA_HOME = [System.Environment]::GetEnvironmentVariable('JAVA_HOME', 'User')
if (-not $env:JAVA_HOME) {
    $env:JAVA_HOME = [System.Environment]::GetEnvironmentVariable('JAVA_HOME', 'Machine')
}

if ($env:JAVA_HOME -and (Test-Path $env:JAVA_HOME)) {
    Write-Status "JAVA_HOME: $env:JAVA_HOME" "Green"
} else {
    Write-Status "JAVA_HOME not set or invalid." "Yellow"
    
    # Search for Java in common locations
    $commonJavaPaths = @(
        "C:\Program Files\Android\Android Studio\jbr",
        "C:\Program Files\Android\Android Studio\jre",
        "C:\Program Files\Java\jdk-17*",
        "C:\Program Files\Java\jdk-11*"
    )
    
    $javaPath = $null
    foreach ($path in $commonJavaPaths) {
        if (Test-Path $path) {
            # Check if it looks like a JDK (has bin/java.exe)
            if (Test-Path (Join-Path $path "bin\java.exe")) {
                $javaPath = $path
                Write-Status "Found Java at: $javaPath" "Green"
                break
            }
        }
    }
    
    if ($javaPath) {
        Write-Status "Setting JAVA_HOME to $javaPath..." "Yellow"
        [System.Environment]::SetEnvironmentVariable('JAVA_HOME', $javaPath, 'User')
        $env:JAVA_HOME = $javaPath
        Write-Status "JAVA_HOME set. Restart terminal to apply." "Green"
        
        # Add to PATH if needed
        $binPath = Join-Path $javaPath "bin"
        if ("$env:PATH" -notlike "*$binPath*") {
            Write-Status "Adding Java bin to PATH..." "Yellow"
            $currentPath = [System.Environment]::GetEnvironmentVariable('PATH', 'User')
            $newPath = "$currentPath;$binPath"
            [System.Environment]::SetEnvironmentVariable('PATH', $newPath, 'User')
            Write-Status "PATH updated. PLEASE RESTART YOUR TERMINAL." "Magenta"
        }
    } else {
        Write-Status "CRITICAL: Java JDK not found." "Red"
        Write-Status "Please install JDK 17 or use the one embedded in Android Studio." "Red"
        exit 1
    }
}

Write-Status "Check complete." "Green"
