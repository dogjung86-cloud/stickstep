-- 환불 버튼(2026-12-10): 앱의 "결제 내역 · 환불" 화면과 pay-refund 엣지 함수가 쓰는 컬럼과 함수.
-- 운영 DB에는 이 파일을 한 번 실행한다(여러 번 실행해도 탈이 없다). schema.sql에도 같은 내용이 들어 있다.
--
-- ① entitlements.used_at: 그 과목의 유료 콘텐츠에 처음 들어간 시각(유료 첫 입장 확인에서 "입장할게요"를 누른 때).
--    그전에는 이 기록이 기기에만 있어서(store.paidUse) 서버가 "이용 전"을 스스로 확인할 수 없었다.
--    환불 함수는 used_at이 비어 있는 과목만 환불한다(환불 정책 2절, 3절).
-- ② orders의 환불 원장: 과목 단위 부분 환불을 적는다. 전부 환불되면 status가 'canceled'가 된다.
--    refund_pending은 진행 중인 환불 하나를 적어 두는 자리다(동시에 두 환불이 돌지 않게 하는 잠금이자,
--    토스 취소와 원장 기록 사이에서 함수가 죽었을 때 다음 호출이 이어서 맞추는 근거).
-- ③ mark_paid_use: 클라이언트는 entitlements를 고칠 수 없어서(RLS는 읽기만) 본인 행의 used_at만 채우는 함수를 둔다.
--    한 번 채운 값은 바꾸지 않는다(비우는 길이 없다).

alter table public.entitlements add column if not exists used_at timestamptz;

alter table public.orders add column if not exists refunded_subject_ids text[] not null default '{}';
alter table public.orders add column if not exists refunded_amount int not null default 0;
alter table public.orders add column if not exists canceled_at timestamptz;
alter table public.orders add column if not exists refund_pending jsonb;

create or replace function public.mark_paid_use(p_subjects text[])
returns void
language sql
security definer set search_path = ''
as $$
  update public.entitlements
     set used_at = now()
   where user_id = (select auth.uid())
     and subject_id = any (p_subjects)
     and used_at is null;
$$;

revoke all on function public.mark_paid_use(text[]) from public, anon;
grant execute on function public.mark_paid_use(text[]) to authenticated;
