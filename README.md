# Myoffice-releases

Myoffice(교직원 퇴근 위젯) 설치파일 배포 저장소입니다. 소스는 비공개 저장소에 있습니다.

- 설치파일: [Releases](https://github.com/bernard1215/Myoffice-releases/releases)에서 최신 `*-setup.exe`(또는 `.msi`)를 받아 실행합니다.
- 자동 업데이트: 앱이 `latest.json`(Vercel)을 확인해 새 버전을 알려 줍니다.

## 릴리즈 방법

소스 저장소에서 버전을 올려 main에 병합합니다. 태그 전에 소스에서 `npm run check`를 통과시켜야 합니다(Actions는 빌드만 하고 테스트·린트는 돌리지 않습니다). 태그 `vX.Y.Z`를 push한 뒤, `gh workflow run release.yml -R bernard1215/Myoffice-releases -f tag=vX.Y.Z`를 실행합니다. Actions(main에서만 실행)가 빌드·서명해 Release를 draft로 올리고, `latest.json`(주소, 서명 키가 앱의 공개키와 같은지 포함)을 검사해 Release를 공개한 뒤 `public/latest.json`을 갱신합니다. 배포 중인 버전보다 낮거나 같은 태그는 실패하며, 의도한 경우에만 `-f allow_downgrade=true`를 붙입니다.

### 교행웹사이트 설치파일 (학교망 대비)

학교망이 GitHub를 막아서 `latest.json`의 `setup.exe` 주소는 교행웹사이트(`https://gyohaengfactory.com/downloads/`)를 가리킵니다. 워크플로가 draft Release를 만든 뒤 publish 잡은 최대 30분 동안 사이트 파일을 기다립니다. 그동안 draft Release의 `*-setup.exe`를 받아(`gh release download vX.Y.Z -R bernard1215/Myoffice-releases -p "*-setup.exe"`) 교행웹사이트 `public/downloads/`와 `app/tools/myoffice/release.ts`에 올려 push합니다. 사이트 파일 해시가 Release 파일과 같아지면 주소를 바꾸고 Release를 공개합니다. 30분을 넘기면 잡이 실패하고 Release는 draft로 남으니, 사이트 배포 뒤 Actions에서 "Re-run failed jobs"를 누릅니다. `.msi` 주소는 GitHub 그대로입니다.
