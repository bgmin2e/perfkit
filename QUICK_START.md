# 🚀 빠른 시작 가이드

## 1단계: 설치 및 빌드

```bash
# 루트에서 의존성 설치
pnpm install

# SDK 빌드
cd packages/sdk && pnpm build && cd ../..
```

> **참고**: SDK 빌드 시 `web-vitals` 모듈을 찾을 수 없다는 에러가 발생하면, `packages/sdk`에서 `pnpm install`을 다시 실행하세요.

## 2단계: 서비스 실행 (3개 터미널 필요)

### 터미널 1: Collector 서버

```bash
cd apps/collector
pnpm dev
```

✅ `http://localhost:4000`에서 실행 확인

### 터미널 2: Dashboard

```bash
cd apps/dashboard
pnpm dev
```

✅ `http://localhost:3000`에서 실행 확인

### 터미널 3: Example Web (테스트용)

```bash
cd apps/example-web
pnpm dev
```

✅ `http://localhost:3001`에서 실행 확인

## 3단계: 데이터 수집 테스트

1. **Example Web 앱 열기**: http://localhost:3001
2. **페이지 새로고침** 여러 번 (F5 또는 Cmd+R)
3. **스크롤** 하거나 클릭하여 상호작용
4. **개발자 도구 열기** (F12)
   - Network 탭에서 `/collect` 요청 확인
   - Console 탭에서 에러 확인

## 4단계: Dashboard 확인

1. **Dashboard 열기**: http://localhost:3000
2. **그래프 확인**: 서비스별 LCP 평균이 표시되는지 확인
3. **자동 갱신**: 30초마다 자동으로 데이터 갱신

## 5단계: API 직접 확인

```bash
# Collector API 테스트
curl http://localhost:4000/api/metrics/lcp-average

# 예상 응답:
# {"data":[{"service_id":"example-web","avg_lcp":1234.56,"count":5}]}
```

## ✅ 확인 체크리스트

- [ ] Collector 서버가 포트 4000에서 실행 중
- [ ] Dashboard가 포트 3000에서 실행 중
- [ ] Example Web이 포트 3001에서 실행 중
- [ ] Example Web 페이지에서 Network 탭에 `/collect` 요청이 보임
- [ ] Dashboard에 그래프가 표시됨 (데이터가 있는 경우)
- [ ] API 응답에 데이터가 포함됨

## 🐛 문제가 있다면?

1. **포트 충돌**: 다른 포트를 사용하는 앱이 있는지 확인
2. **SDK 빌드**: `packages/sdk`에서 `pnpm build` 실행했는지 확인
3. **의존성**: 루트에서 `pnpm install` 실행했는지 확인
4. **브라우저 콘솔**: 개발자 도구에서 에러 메시지 확인
