# PAYMENTS.md — 토스페이먼츠 결제 연동 정본 (2026-08-13)

PG 심사 대기 기간에 **테스트 키로 전 구간을 가동**해 두고, 계약 완료 후 **키 2개만 교체**하면
실결제가 열리는 구조다. 이 문서가 결제 관련 구조·키 교체·운영 절차의 단일 정본이다.
**2026-11-10 토스 카드 결제 승인 완료 → 라이브 전환 착수**(진행 상태는 아래 2단계 표가 정본).
**2026-12-08 판매 스위치를 열었다**(과학 2종, 아래 "판매 스위치" 절). 같은 날 결제 복귀 주소 버그를 함께 고쳤다(같은 절).

## 구조 — "주문은 서버가, 가격도 서버가"

```
페이월(paywall.ts) ─ CTA → 주문 확인 시트(보호자 동의 체크·전상법 고지·BIZ_INFO)
  → buyPremium(core/purchase.ts)
    ① pay-order(수파베이스 엣지 함수) ─ JWT 검증 → 가격 재계산·대조 → orders(pending) 생성
    ② 토스 v2 SDK(js.tosspayments.com/v2/standard) requestPayment(method: CARD — 카드/간편 통합결제창)
    ③ 결제창 인증 → successUrl(/?pay=ok&paymentKey&orderId&amount) 리다이렉트 복귀
  → capturePaymentReturn(main.ts 부팅 최상단 — 주소 즉시 청소, OAuth ?code 오인 차단)
  → resumePaymentConfirm ─ 세션 복원 대기 → ④ pay-confirm(엣지 함수)
    → 토스 승인 API(POST /v1/payments/confirm, Basic base64("시크릿키:"), 멱등 키 = orderId)
    → orders paid 갱신 + entitlements(과목별 이용권) 지급 → 클라 store 반영 + 성공 스낵
```

- **가격표(2026-12-03 사용자 확정)**: 소장 정가 7,900/13,900/18,900원(4과목째부터 과목당 6,300원), 초얼리버드
  과목당 4,900원(켬), 30일 패스 4,900원(닫음). 스위치 둘이 클라와 서버에 짝으로 있다: `EARLY_BIRD.active` ↔
  `EARLY_BIRD_OPEN`, `PASS30_OPEN` ↔ `PASS30_OPEN`. 서버는 초얼리버드가 켜져 있을 때만 할인가 주문을 받고,
  패스가 닫혀 있으면 패스 주문을 403(`not_on_sale`)으로 거절한다. 운영 확인: GET pay-order의 `earlyBird`, `pass30`.
- **가격 검증**: pay-order가 정가 사다리·얼리버드 균일가·30일 패스 세 "판매 성립 가격"만 승인
  (클라 조작·스테일 차단). 가격표는 `src/core/purchase.ts` ↔ `supabase/functions/pay-order/index.ts`
  양쪽에 있고 **qa/e2e-pay.mjs [P]부가 일치를 기계 검증**한다 — 가격 바꿀 때 반드시 둘 다 + 함수 재배포.
- **이용권 서버 진실 = entitlements 테이블**: 소장 = expires_at null, 30일 패스 = 승인 시각+30일
  (만료 집행은 로그인 시 refreshEntitlements가 교체 반영 — 오프라인 기기는 다음 접속 때).
  progress.premium은 편의 동기화 값 유지(진실 아님). RLS = 본인 행 읽기만, 쓰기는 엣지 함수(service role)뿐.
- **잠금 판정도 과목별(2026-12-03)**: 이용권이 과목별로 지급되는 것에 맞춰, 유료 레슨, 유료 개념 영상, 단원 평가 재응시는
  그 단원이 속한 이용권(`sci-g1` 등)이 기기의 `premiumSubjectIds`에 있을 때만 열린다(`purchase.ts` `hasPass`, 규칙은
  CLAUDE.md 「프리미엄 잠금」). 그전에는 `premium` 하나만 봐서 한 과목만 사도 전 과목이 열렸다. 과목 목록 없이
  `premium: true`만 있는 상태(옛 저장분, e2e 시드, 그리고 다른 기기에서 로그인한 직후 `refreshEntitlements`가 실패했을 때)는
  판매 과목 전체를 가진 것으로 친다. 오답노트, 튜터, 미니게임, 취약 단원 문제 뽑기는 이용권이 하나라도 있으면 열린다.
- **멱등**: 같은 주문 재승인 호출(성공 페이지 새로고침)은 지급 보증 후 결과만 반환. 패스 만료는
  승인 시각 앵커라 재호출로 늘어나지 않고, 더 긴 기존 이용권을 절대 단축하지 않는다.
- **보호자 동의 증적**: 시트 체크 → orders.guardian_consent + consent_ua(전상법 13조 2항 대응).
  시트에 의무 고지 원문·사업자 정보(BIZ_INFO)·환불 요약 표기.

## 키 체계 — 지금 어떤 키로 돌고 있나

| 자리 | 값 | 교체 방법 |
|---|---|---|
| 클라이언트 키 | 운영 = Vercel env `VITE_TOSS_CLIENT_KEY`(live_ck_, **Production 환경만**). 코드 기본값(sticksbzvn 테스트 키, purchase.ts)은 dev·프리뷰 빌드 몫 | Vercel 대시보드 → stickstep → Settings → Environment Variables. **빌드 때 주입**되므로 바꾼 뒤 재배포(main push 또는 Redeploy)해야 반영 |
| 시크릿 키 | supabase secrets `TOSS_SECRET_KEY`(운영 = live_sk_) | 수파베이스 대시보드 → Edge Functions → Secrets. 저장하면 함수 재배포 없이 반영 |
| 보안 키(웹훅 서명) | supabase secrets `TOSS_WEBHOOK_SECRET`에 보관(아직 미사용, 웹훅 도입 대비) | 〃 |

- 우리 연동(v2 통합결제창 requestPayment)이 쓰는 키는 개발자센터의 **"API 개별 연동 키"**(test_ck_/test_sk_,
  MID별)다 — "주문서형·결제창형 연동 키"(test_gck_/gsk_)는 결제위젯용이라 해당 없음.
- 클라이언트 키는 **공개 식별값**(토스 문서 명시)이라 코드·번들 노출 무해. 시크릿 키는 서버(엣지 함수)에만.
- 두 키는 **같은 상점 짝**이어야 한다(짝이 어긋나면 승인 단계에서 상점 불일치 오류).
- 테스트 키 가동 중에는 체크아웃 시트에 "테스트 결제" 배지가 뜬다(live_ck_ 키면 자동 소멸).
- **키 짝 가드(2026-11-10)**: 클라가 주문 바디에 `clientMode`(클라 키 접두로 판별한 live/test)를 싣고,
  pay-order가 서버 시크릿 접두와 대조해 **다르거나 시크릿이 없으면 503**("결제 설정을 점검하고 있어요")으로
  결제창을 열기 전에 막는다. 두 키 교체 사이의 틈, 한쪽만 바뀐 설정 사고, 프리뷰 빌드(테스트 키)가 라이브
  서버를 만나는 경우가 모두 "카드 인증 뒤 승인 실패" 대신 사전 차단이 된다. clientMode 없는 구버전 클라는 통과.
- **운영 점검**: `GET https://<ref>.supabase.co/functions/v1/pay-order` → `{"ok":true,"mode":"live|test|unset"}`
  (키 값은 비공개, 접두만 판별). 라이브 확인 = 이 응답 + 운영 번들의 `live_ck_` 접두 + 시트 테스트 배지 소멸.
- **pay-confirm에는 폴백 키가 없다**(2026-11-10 제거): 시크릿 미설정이면 503(주문을 failed로 만들지 않음).

### 1단계 — 내 상점(MID: sticksbzvn) 테스트 키로 교체 ✓ 완료(2026-08-14)

사용자 제공 API 개별 연동 테스트 키로 교체 완료 — 클라 = purchase.ts 기본값, 서버 =
TOSS_SECRET_KEY 시크릿, 보안 키 = TOSS_WEBHOOK_SECRET 시크릿. 검증: 결제창이 sticksbzvn 상점
설정(간편결제 목록 카카오페이·토스페이)으로 렌더 + 승인 API 인증 정상(가짜 키 프로브 =
NOT_FOUND_PAYMENT_SESSION, UNAUTHORIZED 아님). 이후 테스트 결제는 개발자센터 테스트 결제내역에 찍힌다.

### 2단계: 라이브 전환(2026-11-10 착수, 카드 결제 승인 완료)

| 순서 | 할 일 | 담당 | 상태 |
|---|---|---|---|
| ① | 키 짝 가드·폴백 제거 코드 선배포(엣지 함수 v4 + main) + 판매 스위치 닫힘 배포(아래 절) | 세션 | ✓ 2026-11-10 |
| ② | 수파베이스 Secrets `TOSS_SECRET_KEY` → live_sk_ | 사용자(대시보드) | ✓ 2026-12-03(사용자 입력. 확인: GET pay-order mode=live, open=false) |
| ③ | Vercel Production env `VITE_TOSS_CLIENT_KEY` → live_ck_ | 사용자(대시보드) | ✓ 2026-12-03(사용자 입력. 유형은 Config: Vercel이 `VITE_` 접두 변수를 Secret 유형으로는 저장하지 않는다. 환경은 Production만) |
| ④ | 재배포(main push 또는 Vercel Redeploy) | 세션 또는 사용자 | ✓ 2026-12-03(main 51d429ba push) |
| ⑤ | 확인: GET pay-order mode=live · 운영 번들 live_ck_ 접두 · 시트 테스트 배지 소멸 | 세션 | ✓ 2026-12-03(GET mode=live·open=false, 운영 번들의 env에 `VITE_TOSS_CLIENT_KEY:"live_ck_…"`. 번들에 남는 test_ck_ 글자는 env가 빌 때만 쓰는 코드 기본값이다. 테스트 배지는 판매 스위치가 닫혀 주문 시트가 열리지 않아 눈으로는 못 봄) |
| ⑥ | 실카드 소액 결제 → orders paid·test_mode false·entitlements 확인 → 상점관리자 취소 → 이용권 회수 | 사용자 결제 + 세션 확인 | 대기(2026-12-08 스위치를 열었으니 다음 차례. 홍보 링크를 돌리기 전에 한다) |

- ②와 ③ 사이의 틈은 키 짝 가드가 "점검 중"으로 막는다(카드 인증 전 단계). 어느 쪽을 먼저 바꿔도 안전.
- 두 키는 개발자센터 → API 키 → **"API 개별 연동 키"** 탭의 라이브 키, **같은 상점(MID sticksbzvn)** 짝이다.
  결제위젯 연동 키(live_gck_/live_gsk_)는 해당 없음.
- 라이브 키는 어떤 파일에도 커밋 금지(시크릿은 supabase secrets, 클라 키는 Vercel env). 세션(에이전트)은
  라이브 키 값을 다루지 않는다: 대시보드 입력은 사용자가 하고, 확인은 모드·접두로만 한다.
- **결제 오픈 체크리스트**(전환과 함께 결정): ① 통신판매업 신고번호를 brand.ts BIZ_INFO + about.html 푸터에 추가 ✓(2026-11-10)
  ② 얼리버드 개시면 purchase.ts EARLY_BIRD.active=true ✓(2026-12-03 초얼리버드 4,900원 켬) ③ 이용약관 명문화(환불은 refund.html 참조 연결) ✓(2026-12-03 public/terms.html 초안, 12-10 적용. 법률 검토는 받지 않음.
  판매는 12-08에 열려 12-08~12-09 결제분은 약관 시행일 전이다. 그 이틀은 환불 정책(refund.html, 8-6부터 시행)과 주문 확인 시트의 고지가 기준)
  ④ 위 ⑥ 실카드 소액 결제·취소 1회 검증 ⑤ Vercel 요금제: Hobby는 약관상 상업 이용 금지라 판매 중에는 Pro가 맞다(사용자 확인 필요, 2026-12-08 기준 기록 없음).

### 판매 스위치(2026-11-10 닫힘으로 배포, 2026-12-08 열림. 판매 과목은 과학만)

- **2026-12-08 열었다**(사용자 지시 "결제 버튼이 막혀 있는데 풀어줘". 인스타 계정을 만들고 홍보를 시작하기 직전).
  연 방법: ① 클라 `src/core/purchase.ts`와 서버 `supabase/functions/pay-order/index.ts`의 `SALES_OPEN`을 둘 다 true로
  ② pay-order를 관리 API로 다시 배포(아래 "서버 배포" 절의 multipart, `.env.local`의 SUPABASE_ACCESS_TOKEN)
  ③ main push로 Vercel 운영 배포. **순서는 서버 먼저**: 클라만 먼저 열리면 CTA를 누른 사람이 403 `sales_closed`를 받는다.
  서버만 먼저 열린 동안은 화면 CTA가 잠겨 있어 아무도 주문하지 못하니 무해하다. 다시 닫을 때도 두 값을 함께 false로 바꾸고 같은 차례로 배포한다.
- 닫힘이면(두 값 false) 페이월은 과목·가격 안내를 그대로 보여 주고 CTA만 "곧 판매를 시작해요"로 잠근다(아래 줄:
  "판매 준비 중이에요 · 무료 레슨은 지금 바로 이용할 수 있어요"). buyPremium은 `{r:"closed"}`를 돌려주고, 서버는 모든 주문을
  403 `sales_closed`로 거절한다(주문 행 미생성). 두 값의 동기는 qa/e2e-pay [P]가 대조한다.
- **결제 복귀 주소 버그(2026-12-08, 열기 전에 찾아 고침)**: purchase.ts가 successUrl·failUrl을 `${location.origin}${BASE_URL}?pay=ok`로
  만들었는데 운영 빌드의 BASE_URL은 `"./"`(vite.config base)라 `https://stickstep.com./?pay=ok`가 됐다. 끝에 점이 붙은 호스트는 브라우저에서
  다른 출처라 localStorage가 비어 있다. 카드 인증을 마치고 돌아오면 로그인 세션이 없어 pay-confirm을 부르지 못하고(승인 재료도 그 출처에만 남는다),
  승인하지 않은 결제는 토스가 청구하지 않으니 돈은 빠지지 않지만 구매가 되지 않는다. 개발 서버는 BASE_URL이 `"/"`라 e2e가 통과했고, 운영에서는
  결제를 끝까지 한 적이 없어(심사 캡처는 인증 화면에서 멈춤, 주문 26건 모두 pending) 드러나지 않았다. 지금은 auth.ts의 OAuth redirectTo와 같이
  `${location.origin}${location.pathname}`로 만들고, e2e-pay [P]가 소스로 이 형태를 확인한다.
- **판매 과목 = 과학 2종(sci-g1·sci-g2)**: 서버 `ON_SALE`이 강제한다(위반 403 `not_on_sale`). 화면은 과목 공개
  게이트가 이미 일반 사용자에게 과학만 보여 준다. 수학을 팔 때는 ON_SALE 추가와 공개 게이트 결정을 함께 한다.
- DEV는 기본 열림(전 e2e 계약 불변), `sessionStorage "ss.sales"="0"`이면 닫힘을 강제한다(눈검수·e2e [F]).
- 운영 확인: `GET .../functions/v1/pay-order` → `{"ok":true,"mode":"live","open":true,"onSale":["sci-g1","sci-g2"],"earlyBird":true,"pass30":false}`
  (닫혀 있으면 `"open":false`). 2026-12-08 연 뒤 실제로 이 값을 받았다(pay-order v10, main 8b5dcbaf).
- **판매 개시 절차(순서를 지킬 것)**: ① 라이브 키 입력(위 표 ②③, 스위치가 닫혀 있으니 먼저 해도 안전) ✓ 2026-12-03
  ② 얼리버드 여부 결정(✓ 2026-12-03 초얼리버드 4,900원 켬) ③ 두 `SALES_OPEN`을 true로, pay-order 재배포, main 배포 ✓ 2026-12-08
  ④ 운영 확인(GET open:true·mode:live, 시트 테스트 배지 소멸) ✓ 2026-12-08 ⑤ 본인 카드 소액 결제 → 상점관리자 취소 → 이용권 회수(위 표 ⑥).
- **2026-12-08 운영 확인 기록**: 운영 번들(index-C8Ke-hIw.js)에 새 복귀 주소 코드와 `VITE_TOSS_CLIENT_KEY:"live_ck_…"`가 들어 있고,
  https://stickstep.com/#/pricing 의 CTA가 "중1 과학 소장하기"로 열려 있으며, 누르면 주문 확인 시트(4,900원, 보호자 동의 체크)가
  "테스트 결제" 배지 없이 뜬다. 로그인하지 않은 브라우저라 시트의 버튼은 "로그인하고 결제 진행"이었고, 세션은 운영 사이트에 비밀번호를
  넣지 않으므로 토스 결제창은 보지 못했다. 결제창, 승인, 이용권 지급은 ⑤(위 표 ⑥)의 본인 카드 결제에서 처음 확인된다.
  로그인하지 않은 주문(POST)은 401 `login_required`로 막힌다. 소개 페이지 가격 구역(4,900원, 정가 7,900원, 두 학년 9,800원)은 앱과 같고,
  "결제는 정식 오픈과 함께 열려요" 문구는 같은 커밋에서 뺐다.
- **판매 전에 막아 둔 것(2026-12-03)**: ① 과목별 잠금(그전에는 중1 과학만 사도 중2 과학의 유료 레슨, 영상, 재응시가
  열렸다. 위 구조 절의 "잠금 판정도 과목별") ② 유료 첫 입장 확인(환불 불가 고지 시트, CLAUDE.md 같은 이름 항목)
  ③ 취약 단원 문제 뽑기도 가진 이용권의 단원만 고른다(2026-12-03 밤, CLAUDE.md 「오답노트 손질」 ③). 셋 다 운영에 나가 있다.
- 왜 스위치가 먼저였나: Vercel에 live_ck_를 넣어 둔 상태에서 스위치 없이 아무 main 푸시가 나가면 그 배포부터
  바로 실판매가 열린다. 스위치가 닫혀 있으면 키를 미리 넣어도 판매는 열리지 않는다.

## 서버 배포·스키마

- 엣지 함수 소스 정본 = `supabase/functions/pay-order|pay-confirm/index.ts`(단일 파일, Deno).
  배포는 관리 API: `POST https://api.supabase.com/v1/projects/{ref}/functions/deploy?slug=<slug>`
  multipart(metadata{entrypoint_path:"index.ts", verify_jwt:false} + file). CORS·JWT는 함수 코드가 처리.
- 테이블 정본 = `supabase/schema.sql`의 "결제" 블록(orders·entitlements·RLS·터치 트리거) —
  적용 완료(2026-08-13). 재적용도 관리 API database/query로(블록 전체 멱등).
- 결제 e2e: `PORT=<dev포트> node qa/e2e-pay.mjs`(62검증: 가격·판매 스위치·판매 과목 동기, 결제 복귀 주소 소스, 폴백 키 0, 키 짝 가드
  소스, 시트 계약(통신판매업 번호 포함), 로그인 게이트, 스텁 왕복(clientMode 포함), 실패 복귀, [E] mode_mismatch 시
  결제창 미개시, [F] 판매 닫힘 시 CTA 잠금·시트 미개시·buyPremium closed).
  **라이브 전환 뒤에는 실서버 테스트 결제가 불가**하다(서버 시크릿이 live라 테스트 키 결제는 키 짝 가드가
  차단). 흐름 검증은 e2e 스텁으로, 실서버 검증은 실카드 소액 결제·취소로 한다.

## PG 심사 대응 (2026-08-14 — 토스 계약 담당자 필수질문 회신 세트)

- **심사 제출 URL**: 상품/서비스 = `https://stickstep.com/#/pricing`(URL 해시 라우팅 — core/route.ts,
  로그인 = `/#/login`, 과목 = `/#/subject/sci` 등) · 환불 정책 = `https://stickstep.com/refund.html`
  (정본) · 서비스 소개 = `/about.html`. QA = `PORT=<포트> node qa/e2e-route.mjs`.
- **심사용 테스트 계정**: `toss@stickstep.com` / `20262026` — Supabase auth 실계정
  (2026-08-14 관리 API로 생성, email_confirm 완료, 일반 권한 = 과학만 노출·비프리미엄이라 결제
  플로우 시연 가능). 로그인 경로 = 마이 탭 또는 `/#/login` → "이메일로 로그인" 토글.
  프리미엄·운영 권한 없음 — PRIVILEGED_EMAILS에 절대 넣지 말 것(넣으면 페이월이 안 떠 심사 불가).
  재발급(비번 변경 포함) = 관리 API `PUT /auth/v1/admin/users/{id}`(service role — PAT로
  api-keys?reveal=true에서 취득).
- **서비스 제공기간 신고 = 12개월**(2026-08-14 사용자 확정): 소장 = 유료 제공기간 12개월 + 이후
  무상 연장 구조(CLAUDE.md 페이월 v4 항목·refund.html 10절 정본). 6개월 초과 상품이라 **가상계좌는
  계약에 넣지 않는다**(토스 정책 — 카드·간편결제만). 단건 최고가 = 심사 당시 노출 기준 24,900원(과학 2종),
  전 과목 공개 시 45,200원(4과목). 2026-12-03 가격 인하 뒤로는 13,900원과 25,200원이라 신고 범위 안이다.
- **결제경로 PPT**: `D:\Brilliant Science\output\toss-pg\` — 가이드 요건 = 표지 가맹점 정보(테스트
  계정 포함)·하단 사업자정보·환불규정·로그인 경로·상품 구매과정·카드 결제경로(비씨는 인증 직전까지),
  전 캡처에 주소창 도메인 + PC 시계 노출 의무.
- **통신판매업 신고번호 ✓(2026-11-10)**: 2026-경기시흥-2497. brand.ts BIZ_INFO(스플래시·페이월·주문 시트)와
  about.html 푸터 두 곳에 기입. 국민카드 계약 조건(신고번호)도 이로써 충족.
- **pay-confirm 폴백 키 제거 ✓(2026-11-10)**: 시크릿 미설정이면 503. 라이브에서 시크릿 누락이
  "문서 상점으로 승인 시도"가 되는 사고를 막는다.

## 운영 메모

- **주문 원장 조회**: orders(user_id·plan·subject_ids·amount·status·receipt_url·test_mode).
  매출전표 URL = receipt_url. 테스트 결제는 test_mode=true로 구분. 2026-11-10부터 test_mode는 **주문
  생성 시점**에 서버 모드로 기록한다(이전엔 승인 때만 기록, 대기 주문은 컬럼 기본값 true). 전환 전 주문은
  심사 기간 테스트 주문 26건(pending·test_mode true·결제 0건, entitlements 0행)이 전부다.
- **환불 처리(수동, 취소 API 미구현)**: 토스 상점관리자에서 결제 취소 → entitlements에서 해당
  과목 행 삭제(또는 expires_at를 과거로) → orders.status='canceled'로 갱신. 정책은 refund.html 정본.
- 30일 패스 재구매(만료 후)는 정상 동작. **활성 패스 중 소장 업그레이드는 페이월이 "이용중"으로
  막는다** — 요청 들어오면 CS로 처리(백로그: 업그레이드 경로).
- 빌링(자동결제) 상점아이디는 만들지 않았다 — 전 SKU 단건 결제(월구독 기각)라 일반 결제창만 연동.
