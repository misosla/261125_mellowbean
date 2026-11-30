// 메뉴를 Supabase에서 불러와 메뉴판을 채웁니다.
// - 한 줄에 4개씩 (태블릿 3개, 휴대폰 2개)
// - 한 페이지에 12개, 넘으면 페이지 번호가 생깁니다
// - 메뉴를 누르면 설명 팝업이 열립니다


// ===== Supabase 연결 정보 (Supabase > Connect에서 복사) =====
const SUPABASE_URL = 'https://pzccxywmzdkhignetpih.supabase.co';
const SUPABASE_KEY = 'sb_publishable_mMuejNo1pqfFu_YpwDZv0w_AumKgiCU';   // 보기 전용 열쇠 (secret 열쇠는 절대 넣지 마세요)

// ===== 한 페이지에 보여줄 메뉴 개수 =====
const MENUS_PER_PAGE = 12;
// ==========================================================


const menuSection = document.querySelector('#menu');
const menuGrid = document.querySelector('.menu-grid');
const pagination = document.querySelector('.pagination');

const popup = document.querySelector('#menu-popup');
const popupPhoto = popup.querySelector('.popup-photo');
const popupName = popup.querySelector('#popup-name');
const popupDesc = popup.querySelector('.popup-desc');
const popupPrice = popup.querySelector('.popup-price');

let allMenus = [];  // Supabase에서 받은 메뉴 전체


// 6500 → "6,500원"
function formatPrice(price) {
  return price.toLocaleString('ko-KR') + '원';
}


// 메뉴판 자리에 안내 문구 하나만 보여줍니다.
function showMessage(text) {
  menuGrid.innerHTML = '';
  const li = document.createElement('li');
  li.className = 'menu-message';
  li.textContent = text;
  menuGrid.append(li);
}


// 메뉴 카드 하나를 만듭니다: 사진 + 이름 + 가격
function makeMenuCard(menu) {
  const li = document.createElement('li');

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'menu-card';

  if (menu.image) {
    const img = document.createElement('img');
    img.src = menu.image;
    img.alt = menu.image_alt || '';
    img.loading = 'lazy';
    card.append(img);
  }

  const name = document.createElement('h3');
  name.textContent = menu.name;

  const price = document.createElement('p');
  price.className = 'price';
  price.textContent = formatPrice(menu.price);

  card.append(name, price);

  // 누르면 이 메뉴의 팝업 열기
  card.addEventListener('click', function () {
    openPopup(menu);
  });

  li.append(card);
  return li;
}


// 원하는 페이지의 메뉴만 보여줍니다. (1페이지 = 1~12번째 메뉴)
function showPage(page) {
  const start = (page - 1) * MENUS_PER_PAGE;
  const menusOnPage = allMenus.slice(start, start + MENUS_PER_PAGE);

  menuGrid.innerHTML = '';
  menusOnPage.forEach(function (menu) {
    menuGrid.append(makeMenuCard(menu));
  });

  makePageButtons(page);
}


// 페이지 번호 버튼을 만듭니다. 페이지가 하나뿐이면 만들지 않습니다.
function makePageButtons(currentPage) {
  pagination.innerHTML = '';
  const totalPages = Math.ceil(allMenus.length / MENUS_PER_PAGE);
  if (totalPages <= 1) return;

  for (let page = 1; page <= totalPages; page++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = page;

    if (page === currentPage) {
      button.setAttribute('aria-current', 'page');  // 지금 보고 있는 페이지 표시
    }

    button.addEventListener('click', function () {
      showPage(page);
      menuSection.scrollIntoView({ behavior: 'smooth' });  // 메뉴 맨 위로 이동
    });

    pagination.append(button);
  }
}


// 팝업에 메뉴 내용을 채우고 엽니다.
function openPopup(menu) {
  if (menu.image) {
    popupPhoto.src = menu.image;
    popupPhoto.alt = menu.image_alt || '';
    popupPhoto.hidden = false;
  } else {
    popupPhoto.hidden = true;
  }
  popupName.textContent = menu.name;
  popupDesc.textContent = menu.description || '';
  popupPrice.textContent = formatPrice(menu.price);

  popup.showModal();
}


// 팝업 닫기: "닫기" 버튼, 팝업 바깥 어두운 곳 클릭, Esc 키
popup.querySelector('.popup-close').addEventListener('click', function () {
  popup.close();
});

popup.addEventListener('click', function (event) {
  if (event.target === popup) popup.close();  // 팝업 바깥을 눌렀을 때
});


// Supabase에서 메뉴를 순서(sort_order)대로 가져옵니다.
async function loadMenus() {
  const address = SUPABASE_URL + '/rest/v1/menus?select=*&order=sort_order,id';

  try {
    const response = await fetch(address, {
      headers: { apikey: SUPABASE_KEY }
    });
    if (!response.ok) throw new Error('응답 코드 ' + response.status);

    allMenus = await response.json();

    if (allMenus.length === 0) {
      showMessage('준비 중인 메뉴예요.');
    } else {
      showPage(1);
    }
  } catch (error) {
    console.log('메뉴를 불러오지 못했어요:', error.message);
    showMessage('메뉴를 불러오지 못했어요. 잠시 후 새로고침해 주세요.');
  }
}

loadMenus();
