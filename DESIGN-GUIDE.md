# 홈페이지 편집 가이드

[design-draft.html](design-draft.html)을 열고 바꿀 제목이나 본문을 검색하세요. 저장한 뒤 같은 파일을 브라우저에서 새로 고치면 됩니다.

- **새 소식**은 `id="news-stories"` 바로 아래에 `<article>` 하나를 추가하세요.
- **논문을 추가할 때**는 `id="publist"`에서 해당 연도의 `.pub` 하나를 복사하세요. 1면 통계는 자동으로 바뀝니다. 2면의 필터 개수와 `.cv-stats`는 직접 고치세요.
- **연구 주제가 바뀌면** `id="projects"` 안에서 질문과 설명을 수정하세요. 새 논문이 나올 때마다 3면을 다시 쓸 필요는 없습니다.

## 1면 · 소개와 소식

소개는 `.fc-about`, 연락처는 `.fc-contact`와 하단 `.footbar`에서 수정합니다. 소속이나 직함이 바뀌면 `.mh` 안의 데스크톱·모바일·인쇄용 문구를 함께 확인하세요.

소식은 `#news-stories` 안에 최신순으로 넣습니다. 기사 하나가 한 장입니다. 맨 앞 기사가 먼저 보이고 다른 기사 제목과 페이지 수는 자동으로 표시됩니다. 제목을 누르면 해당 기사가 같은 칸에 열립니다.

```html
<article>
  <p class="story-date"><time datetime="2024-01">Jan 2024</time> &nbsp; / &nbsp; Award</p>
  <h3>Best Paper Award at ICSMB 2024 in Fukuoka</h3>
  <div class="story-content">
    <p>My undergraduate research received a Best Paper Award in Fukuoka.</p>
  </div>
</article>
```

사진은 기존 기사처럼 `.story-content` 안의 첫 문단 앞에 `<figure>`를 넣고 경로, 원본 너비와 높이, 대체 텍스트, 사진 설명을 수정하세요. 세로 사진은 `class="story-content portrait"`를 쓰면 데스크톱에서 본문 왼쪽에 전체 사진이 보입니다.

## 2면 · 논문과 이력

1. `#publist`에서 해당 연도 구분선(`.year-div`) 아래에 논문을 넣으세요. 화면에는 파일 순서대로 표시됩니다. 새 연도를 맨 위에 추가하면 `first` 클래스도 새 구분선으로 옮깁니다.
2. `.pub`의 `data-type`은 `journal`, `conference`, `preprint` 중 하나로, `data-year`는 출판 연도로 지정하세요. 대표 논문에만 `data-selected="1"`을 붙입니다.
3. 제목·저자·게재처와 `.pub-links`를 수정하세요. 본인 이름은 `<b>Siheon Joo</b>`로 표시합니다. FACS-Net의 **Project** 링크는 3면 `#projects`로 이동합니다.
4. `.pubfilters`의 전체 및 유형별 개수와 `.cv-stats`의 숫자를 맞추세요. 논문 번호와 **Cite**는 자동 생성됩니다. DOI 또는 arXiv 링크가 OpenAlex 자료와 일치하고 인용이 있으면 인용수도 표시됩니다.

학력과 수상은 2면 `.pcol-left`와 1면의 인쇄용 `.cv-edu`를 함께 수정하세요. 수상 항목은 `.brief` 하나씩 복사합니다.

## 3면 · 연구 질문과 그림

`.research-cracks`와 `.research-motion`은 각각 질문(`h3`), 짧은 설명(`.research-copy`), 관련 링크(`.research-links`)로 구성됩니다. 주제를 추가하려면 `#research-stories` 안에 기존 `<article>`을 복사하고 내용을 바꾸세요.

[public/research.css](public/research.css)에서 그림에 표시할 영역을 지정합니다. 좌표는 원본의 왼쪽 위를 기준으로 잰 픽셀 값입니다. 이미지를 교체하면 좌표와 대체 텍스트(`alt`)를 수정하고 확대 화면도 확인하세요. 1면과 3면이 I3CE 사진을 함께 쓰므로 대표 사진을 바꿀 때는 새 파일명을 사용하세요.

| 그림 | 원본 파일 | 원본 너비 | 시작점 (x, y) | 표시 영역 |
|---|---|---:|---|---|
| 노면 사진 | `public/blog/251222/Fig6.png` | 1054 | (165, 75) | 131 × 131 |
| Hybrid-Segmentor | 같은 그림 | 1054 | (165, 492) | 131 × 131 |
| FACS-Net | 같은 그림 | 1054 | (165, 352) | 131 × 131 |
| 교통 영상 | `public/images/i3ce2026.jpg` | 3133 | (1292, 245) | 552 × 287 |

`.research-crop`에서 `--source-width`, `--x`, `--y`, `--crop-width`, `--crop-height`를 정합니다. 두 예측 그림은 각각 `.research-hybrid`, `.research-facs`에서 `--y`만 바꿉니다. 교통 영상은 `.research-traffic`에서 별도로 지정합니다.

## 확인과 배포

- 뉴스와 연구 주제 위에서 휠을 아래로 돌리거나 위로 쓸면 다음 기사가 오른쪽에서 들어옵니다. 화살표 버튼, 가로 스와이프, 키보드 좌우 방향키로도 넘길 수 있습니다. 첫 글과 마지막 글 바깥으로는 이전·다음 지면으로 이어집니다.
- 데스크톱에서 1·2·3면 전환과 논문 검색·필터를 확인하세요. 모바일에서는 소개(01 A) → 소식(01 B) → 이력·논문 → 연구 질문 순으로 읽히고, 가로로 밀지 않아도 본문이 보여야 합니다.
- **Download CV**로 인쇄 미리보기를 여세요. 필터를 켠 상태에서도 사진·연락처·학력·수상과 전체 논문이 나오고 소식과 연구 기사는 빠져야 합니다. PDF는 인쇄 창에서 저장합니다.
- `main`에 푸시하면 [배포 워크플로](.github/workflows/deploy.yml)가 `design-draft.html`을 사이트의 `index.html`로 복사하고 `public/`과 `src/images/`를 함께 배포합니다. 새 이미지는 이 두 폴더에 넣고 경로의 대소문자를 맞추세요.
