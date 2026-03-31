; ============================================================
; ahkui_loader.ahk  –  AHK UI Hub Loader  v1.0
; Drop this next to your main script and #Include it
; ============================================================

; AHKUIHub(apiBase, opts)
;   apiBase  – your Netlify URL, e.g. "https://myhub.netlify.app/api/ui"
;   opts     – object with fields:
;                key   : your secret API key
;                name  : component name to fetch
;                exec  : true  → run the fetched code
;                      : false → just return the source string

AHKUIHub(apiBase, opts) {
    name   := opts.name
    apiKey := opts.key
    doExec := opts.HasKey("exec") ? opts.exec : false

    ; Build request URL
    url := apiBase . "?name=" . name . "&key=" . apiKey

    ; HTTP fetch via built-in COM (no extra installs needed)
    http := ComObjCreate("WinHttp.WinHttpRequest.5.1")
    http.Open("GET", url, false)
    http.SetRequestHeader("User-Agent", "AHKUIHub/1.0")
    http.Send()

    if (http.Status != 200) {
        MsgBox, 16, AHK UI Hub Error
            , % "Failed to load component '" . name . "'`nHTTP status: " . http.Status
        return false
    }

    source := http.ResponseText

    if (!doExec) {
        return source
    }

    ; Write to temp file and run it
    tmpFile := A_Temp . "\ahkui_" . name . "_" . A_TickCount . ".ahk"
    FileDelete, %tmpFile%
    FileAppend, %source%, %tmpFile%

    ; Run with current AHK interpreter
    Run, % """" . A_AhkPath . """ """ . tmpFile . """"

    ; Optional: clean up temp file after 5 seconds
    ; (comment out if your UI needs to persist)
    SetTimer, __AHKUIHub_Cleanup, -5000
    __AHKUIHub_TmpFile := tmpFile
    return source

    __AHKUIHub_Cleanup:
        FileDelete, % __AHKUIHub_TmpFile
    return
}

; ============================================================
; TEST UI COMPONENT
; Save this block separately as a component named "NoTitleBar_Rounded"
; or paste it directly to test locally
; ============================================================
/*
;; Component: NoTitleBar_Rounded
;; Draggable, no title bar, rounded corners

#NoEnv
#SingleInstance Force
SetBatchLines, -1

global isDragging := false
global dragStartX, dragStartY

; Create GUI — no title bar, rounded corners via DWM
Gui, New, +LastFound -Caption +E0x20 HWNDhWnd
Gui, Color, 1a1a2e
Gui, Font, s13 cE8E8F0, Segoe UI

; Add rounded corners (Windows 11 DWM attribute)
; Attribute 33 = DWMWA_WINDOW_CORNER_PREFERENCE, value 2 = DWMWCP_ROUND
DllCall("dwmapi\DwmSetWindowAttribute"
    , "Ptr", hWnd
    , "UInt", 33
    , "Int*", 2
    , "UInt", 4)

; Border (accent color)
DllCall("dwmapi\DwmSetWindowAttribute"
    , "Ptr", hWnd
    , "UInt", 34
    , "Int*", 0x00FF6478  ; BGR accent
    , "UInt", 4)

Gui, Add, Text, x20 y20 w260 h30 +0x200, AHK UI Hub — Test Window
Gui, Add, Text, x20 y55 w260 cA0A0C0, This window has no titlebar.`nDrag it anywhere. Rounded corners.
Gui, Add, Button, x20 y120 w100 h32 gCloseWindow, Close

Gui, Show, w300 h170 Center, TestUI

; Drag support
OnMessage(0x201, "WM_LBUTTONDOWN")
return

WM_LBUTTONDOWN(wParam, lParam) {
    PostMessage, 0x00A1, 2, 0
}

CloseWindow:
Gui, Destroy
ExitApp
*/
