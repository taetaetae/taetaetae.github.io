# 꿈꾸는 태태태의 공간

[Astro](https://astro.build) 기반의 정적 블로그입니다. `master` 브랜치에 push하면 GitHub Actions가 빌드하여 `gh-pages` 브랜치로 배포합니다.

## 글 쓰기

`content/posts/` 아래에 마크다운 파일을 추가합니다. 파일 이름이 주소(`/posts/파일이름/`)가 됩니다.

```markdown
---
title: "글 제목"
date: 2026-01-01T10:00:00+09:00
categories:
  - tech
tags:
  - java
featuredImage: /images/글-이름/cover.png
---

본문은 표준 마크다운으로 작성합니다.
```

| 항목 | 설명 |
| --- | --- |
| `title`, `date` | 필수 항목입니다. |
| `categories`, `tags` | 목록으로 작성합니다. |
| `description` | 검색 결과와 공유 미리보기에 쓰는 요약입니다. 생략하면 본문 앞부분을 사용합니다. |
| `featuredImage` | 글 상단과 목록, 공유 미리보기에 사용하는 대표 이미지입니다. |
| `series` | 같은 값을 쓴 글끼리 연재로 묶어 순서 목록을 보여 줍니다. |
| `url` | 주소를 직접 지정할 때만 사용합니다. |
| `draft: true` | 빌드에서 제외합니다. |

### 이미지와 캡션

이미지 파일은 `static/images/글-이름/`에 넣고, 이미지 바로 다음 줄에 쓴 글이 캡션이 됩니다.

```markdown
![대체 텍스트](/images/글-이름/photo.jpg)
캡션으로 표시할 문장<br>출처 : https://example.com
```

이미지는 빌드할 때 화면 크기에 맞는 WebP로 자동 변환되므로 원본을 그대로 넣으면 됩니다.

### 유튜브 영상

영상 주소를 한 줄에 단독으로 적으면 재생기로 표시됩니다.

```markdown
https://www.youtube.com/watch?v=영상ID
```

## 로컬에서 확인하기

```shell
npm install
npm run dev
npm run build
npm run preview
```

검색 기능은 `npm run build`로 만든 결과물(`npm run preview`)에서만 동작합니다.

## 설정

사이트 제목, 소개, 소셜 링크, 애드센스, 댓글, 검색 엔진 소유 확인 값은 `src/consts.ts`에서 관리합니다.
