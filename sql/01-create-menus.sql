-- =====================================================
-- MELLOW BEAN 메뉴판 표 만들기
-- 사용법: Supabase > SQL Editor에 전체를 붙여넣고 Run
-- 주의: 다시 실행하면 표를 지우고 처음 메뉴 3개로 되돌립니다.
--       메뉴를 고친 뒤에는 실행하지 마세요.
-- =====================================================


-- ⓪ 이미 있는 menus 표를 지우고 새로 시작
drop table if exists menus;


-- ① 메뉴판 표 만들기
create table menus (
  id bigint generated always as identity primary key,  -- 자동 번호
  name text not null,          -- 메뉴 이름
  description text,            -- 한 줄 설명
  price integer not null,      -- 가격 (숫자만, 예: 6500)
  image text,                  -- 사진 위치 (예: images/menu-ade.jpg)
  image_alt text,              -- 사진 설명
  sort_order integer default 0 -- 보이는 순서 (작은 숫자가 위)
);


-- ② 자물쇠 켜기: 허락한 일만 할 수 있게
alter table menus enable row level security;


-- ③ 허락: 누구나 메뉴를 "보기"만 할 수 있음
create policy "누구나 메뉴를 볼 수 있음"
on menus for select
to anon, authenticated
using (true);

-- 사이트가 표를 읽을 수 있게 문 열어주기 (보기만)
grant select on menus to anon, authenticated;


-- ④ 지금 사이트에 있는 메뉴 3개 그대로 넣기
insert into menus (name, description, price, image, image_alt, sort_order) values
('Cream Latte', '부드러운 크림과 에스프레소가 어우러진 시그니처 라떼', 6500, 'images/menu-cafe-latte.jpg', '나뭇잎 무늬 라떼아트를 올린 라떼', 1),
('Classic Tiramisu', '진한 마스카포네 크림과 커피 향을 담은 수제 티라미수', 7000, 'images/menu-tiramisu.jpg', '초콜릿을 올린 티라미수', 2),
('Mellow Ade', '레몬과 허브를 사용한 상큼한 시그니처 에이드', 6000, 'images/menu-ade.jpg', '줄무늬 빨대를 꽂은 노란 에이드', 3);
