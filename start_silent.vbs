Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
pythonw = baseDir & "\.venv\Scripts\pythonw.exe"
appScript = baseDir & "\app.py"

' Check if server is already listening on port 8000
Function IsRunning()
    On Error Resume Next
    Set http = CreateObject("MSXML2.XMLHTTP")
    http.Open "GET", "http://127.0.0.1:8000/api/health", False
    http.Send
    IsRunning = (Err.Number = 0 And http.Status = 200)
    On Error GoTo 0
End Function

If Not IsRunning() Then
    shell.CurrentDirectory = baseDir
    If fso.FileExists(pythonw) Then
        shell.Run """" & pythonw & """ """ & appScript & """", 0, False
    Else
        shell.Run "pythonw """ & appScript & """", 0, False
    End If

    ' Wait up to 6 seconds for FastAPI to come up
    For i = 1 To 12
        WScript.Sleep 500
        If IsRunning() Then Exit For
    Next
End If

shell.Run "http://127.0.0.1:8000", 1, False
