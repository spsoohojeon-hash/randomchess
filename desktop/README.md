# 랜덤능력체스 Windows 앱 실행기

이 실행기는 기존 랜능체 사이트를 주소창과 탭이 없는 Edge 또는 Chrome 앱 창에서 엽니다. 별도 브라우저가 없으면 기본 브라우저에서 열립니다. 인터넷과 기존 게임 서버가 필요하며 독립 오프라인 게임은 아닙니다. 기존 접속 계정/연구실 인증은 서버의 인증을 그대로 사용합니다. 비밀번호나 모델 파일을 포함하지 않고 자동 실행 등록도 하지 않습니다.

Windows에서 `RandomChess.cmd`를 더블 클릭하면 즉시 열립니다. EXE는 PowerShell에서 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build-windows.ps1`로 빌드할 수 있습니다. 소스와 빌드 스크립트를 같은 폴더에 둡니다. 출력은 `RandomChess.exe`이며 설치 없이 개별 실행할 수 있습니다. 서명 없는 자체 빌드이므로 Windows에 알 수 없는 게시자로 표시될 수 있습니다.

프로젝트에서 빌드하는 경우:

```powershell
cd C:\Users\minja\randomchess-ai
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\desktop\build-windows.ps1
```

새 튜토리얼(`/tutorial`)은 서버에 최신 코드가 배포된 이후 제공됩니다. 실행기 업데이트는 사이트 배포를 대신하지 않습니다.
