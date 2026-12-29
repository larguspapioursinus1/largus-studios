/* the page for a vacant position */
const N={house:'Houses and villas',guest:'Guesthouses',cars:'Car rental',food:'Restaurants and cafés',shop:'Shops',hair:'Barbers and salons',tours:'Tours',funeral:'Funeral homes',other:'Repair and services'};document.getElementById('k').textContent=(N[new URLSearchParams(location.search).get('kind')]||'any business').toLowerCase();
/* opened on its own, outside the website: go to the front page */
document.getElementById('mine').onclick=()=>{location.href='./#hero'};
