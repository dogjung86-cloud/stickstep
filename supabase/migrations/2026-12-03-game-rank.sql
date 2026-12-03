-- 게임 점수 랭킹(2026-12-03 사용자 지시): 게임마다 최고 기록으로 겨루는 순위. "전체"와 "우리 학교" 두 범위.
-- 운영 Supabase의 SQL Editor에 이 파일 전체를 붙여 넣고 한 번 실행한다(여러 번 실행해도 안전. 표는 건드리지 않고 함수 하나만 만든다).
-- 먼저 2026-11-14-school-rank.sql이 적용돼 있어야 한다(rank_name 함수와 profiles.rank_hidden을 쓴다).
--
-- 표를 직접 읽게 하지 않는다. 아래 함수(security definer)가 정해진 모양의 집계만 돌려준다.
--   game_rank_board(p_game, p_scope)
--     p_game : 'cosmo'(태양 만들기) | 'steprush'(스텝 러시) | 'lasermaze'(레이저 미로) | 'onestroke'(네온 한붓그리기)
--     p_scope: 'all'(전체. 누구나 부를 수 있다) | 'school'(내 학교 안. 로그인하고 학교를 등록한 본인 학교만)
--   돌려주는 것: 위에서 20명(이름, 점수, 순위, 나인지) + 내 한 줄(이름, 점수, 숨김 여부, 순위) + 순위에 오른 사람 수.
-- 남에게 보이는 것은 닉네임과 그 게임의 최고 기록뿐이다. 닉네임이 없거나 쓸 수 없는 말이면 기본 이름("스텝 친구").
-- 소셜 이름, 이메일, 아바타, 학교, 사용자 id는 돌려주지 않는다. "순위에 내 이름 올리기"를 끈 사람(rank_hidden)은 어느 순위에도 나오지 않는다.
--
-- 점수는 기기가 보고하는 값(progress.minigame)이라 조작할 수 있다. 느슨한 방어로, 게임마다 정한 상한을 넘는 값은 순위에서 뺀다
-- (잘라서 올리면 조작한 사람끼리 1위에서 만나므로 아예 뺀다). 상한은 앱 core/gameRank.ts의 GAMES와 같은 값이다.

create or replace function public.game_rank_board(p_game text, p_scope text default 'all')
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with cap as (
    select case p_game
      when 'cosmo' then 2000000
      when 'steprush' then 100000
      when 'lasermaze' then 5000
      when 'onestroke' then 5000
    end::numeric as mx
  ),
  me as (
    select id, school_code, school_name from public.profiles where id = auth.uid()
  ),
  m as (
    select p.id,
           public.rank_name(p.nickname) as name,
           p.rank_hidden as hidden,
           -- 숫자가 아니거나 상한을 넘는 값은 0으로 본다(터무니없이 큰 값을 정수로 바꾸다 함수 전체가 실패하지 않게 먼저 견준다)
           case
             when jsonb_typeof(g.minigame -> p_game) = 'number'
              and (g.minigame ->> p_game)::numeric >= 1
              and (g.minigame ->> p_game)::numeric <= (select mx from cap)
             then floor((g.minigame ->> p_game)::numeric)::bigint
             else 0
           end as score
    from public.profiles p
    join public.progress g on g.user_id = p.id
    where (select mx from cap) is not null
      and (
        p_scope = 'all'
        or (p_scope = 'school' and p.school_code is not null and p.school_code = (select school_code from me))
      )
  ),
  ok as (
    select * from m where score > 0
  ),
  v as (
    select ok.*, rank() over (order by ok.score desc, ok.id) as rk from ok where not ok.hidden
  )
  select case
    when (select mx from cap) is null or p_scope not in ('all', 'school') then null
    when p_scope = 'school' and not exists (select 1 from me where school_code is not null) then null
    else jsonb_build_object(
      'school', case when p_scope = 'school' then (select school_name from me) else null end,
      'players', (select count(*)::int from v),
      'top', coalesce((
        select jsonb_agg(jsonb_build_object('name', t.name, 'score', t.score, 'rank', t.rk, 'me', coalesce(t.id = auth.uid(), false)) order by t.rk)
        from (select * from v order by rk limit 20) t
      ), '[]'::jsonb),
      'me', (
        select jsonb_build_object('name', ok.name, 'score', ok.score, 'hidden', ok.hidden,
                                  'rank', (select v.rk from v where v.id = ok.id))
        from ok where ok.id = auth.uid()
      )
    )
  end;
$$;

revoke all on function public.game_rank_board(text, text) from public;
grant execute on function public.game_rank_board(text, text) to anon, authenticated;
