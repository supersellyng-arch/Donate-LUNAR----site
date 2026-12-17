/* DONATE LUNAR. Настройка Supabase — в CONFIG ниже. */
const CONFIG = {
  supabaseUrl: "https://ovxsecrnpedernmepahx.supabase.co/rest/v1/",
  supabaseAnonKey: "sb_secret_SGSd6jdaHBgEhjarZDC-dg_3JPcSioo",
  telegram: "donategamelunar",
  paymentNumber: "77519013",
  paymentRecipient: "Оскар Ш",
  adminEmail: "cheatergta6@gmail.com"
};
const hasCloud = window.supabase && CONFIG.supabaseUrl.startsWith("https://") && CONFIG.supabaseAnonKey.length > 20;
const db = hasCloud ? window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey) : null;
let user=null, profile=null, categories=[], products=[], cart=[], activeCategory="Все", coupon=null, steamLogin="";
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const demoCategories=["Telegram","Игры","Подписки","Другое"];
const demoProducts=[
 {id:"stars",name:"Telegram Stars",category:"Telegram",icon:"⭐",tone:"purple",description:"Звёзды Telegram",price:6,unit:"за 13 ⭐",featured:true},
 {id:"pubg",name:"PUBG Mobile",category:"Игры",icon:"🎮",tone:"blue",description:"UC и наборы",price:19,unit:"от 60 UC",featured:true},
 {id:"premium",name:"Telegram Premium",category:"Telegram",icon:"✈️",tone:"blue",description:"Подписка",price:51,unit:"от 1 месяца",featured:true},
 {id:"spotify",name:"Spotify",category:"Подписки",icon:"🎵",tone:"gold",description:"Подписка",price:51,unit:"от 1 месяца",featured:true},
 {id:"valorant",name:"VALORANT",category:"Игры",icon:"🎯",tone:"purple",description:"Valorant Points",price:70,unit:"от 240 VP"},
 {id:"standoff",name:"Standoff 2",category:"Игры",icon:"🔫",tone:"blue",description:"Gold и пропуск",price:32,unit:"от 100 G"},
 {id:"steam",name:"Steam",category:"Другое",icon:"♨",tone:"blue",description:"Пополнение кошелька",price:19,unit:"за 1 $"},
 {id:"discord",name:"Discord Nitro",category:"Подписки",icon:"💬",tone:"purple",description:"Подписка",price:0,unit:"уточнить цену"}
];
function toast(t){let x=$("#toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2600)}
function modal(html){$("#modalContent").innerHTML=html;$("#modalOverlay").classList.add("open")}
function closeModal(){$("#modalOverlay").classList.remove("open")}
function money(n){return Number(n||0).toLocaleString("ru-RU",{maximumFractionDigits:2})+" руб."}
async function loadData(){
 if(db){try{let [c,p]=await Promise.all([db.from("categories").select("*").order("sort_order"),db.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false})]);if(!c.error&&!p.error){categories=c.data;products=p.data;render();return}}catch(e){console.warn(e)}}
 categories=demoCategories.map((name,i)=>({id:name,name,sort_order:i}));products=demoProducts;render();
}
function render(){
 let cats=["Все",...categories.map(c=>c.name)];$("#categoryFilters").innerHTML=cats.map(c=>`<button class="chip ${activeCategory===c?"active":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
 const q=($("#searchInput")?.value||"").toLowerCase();
 let filtered=products.filter(p=>(activeCategory==="Все"||p.category===activeCategory)&&(`${p.name} ${p.description||""} ${p.category}`).toLowerCase().includes(q));
 $("#catalogCount").textContent=filtered.length+" товаров";
 const card=p=>`<article class="product" data-product="${esc(p.id)}"><div class="product-art ${esc(p.tone||"blue")}">${esc(p.icon||"🎁")}</div><div class="product-info"><h3>${esc(p.name)}</h3><p>${esc(p.description||p.category||"Цифровой товар")}</p><div class="product-price">от <b>${money(p.price)}</b></div></div></article>`;
 $("#products").innerHTML=filtered.length?filtered.map(card).join(""):`<p class="muted">Ничего не найдено.</p>`;
 $("#featured").innerHTML=products.filter(p=>p.featured).slice(0,4).map(card).join("");
 $("#cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
}
function productById(id){return products.find(p=>String(p.id)===String(id))}
function openProduct(id){
 const p=productById(id);if(!p)return;
 modal(`<h2>${esc(p.icon||"🎁")} ${esc(p.name)}</h2><p class="muted">${esc(p.description||"Выберите нужный вариант и добавьте товар в корзину.")}</p>
 <div class="field">Вариант / количество<input id="variant" placeholder="Например: 100 звёзд или 660 UC"></div>
 <div class="field">Цена, руб.<input id="itemPrice" type="number" min="0" step=".5" value="${Number(p.price)||0}"></div>
 <div class="field">Комментарий (необязательно)<input id="itemNote" placeholder="ID игрока, логин или дополнительные данные"></div>
 <button class="gold-btn" id="addCart">Добавить в корзину</button>`);
 $("#addCart").onclick=()=>{let price=Number($("#itemPrice").value);if(!(price>0)){toast("Укажите корректную цену");return}cart.push({id:p.id,name:p.name,variant:$("#variant").value||p.unit,price,note:$("#itemNote").value,qty:1});render();closeModal();toast("Добавлено в корзину")};
}
function openCart(){
 if(!cart.length){modal("<h2>Корзина</h2><p class='muted'>Пока здесь пусто. Выберите товар в каталоге.</p>");return}
 let total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 modal(`<h2>Корзина</h2>${cart.map((x,i)=>`<div class="line-item"><div><b>${esc(x.name)}</b><small>${esc(x.variant)} · ${money(x.price)}</small></div><button class="secondary" data-remove="${i}">Удалить</button></div>`).join("")}
 <div class="field">Купон на скидку<input id="couponInput" placeholder="Введите промокод"></div><button class="secondary" id="applyCoupon">Применить купон</button>
 <div class="total"><span>Итого</span><b>${money(coupon?total*(1-coupon.discount_percent/100):total)}</b></div><button class="gold-btn" id="checkout">Перейти к оплате</button>`);
 document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.remove,1);openCart();render()});
 $("#applyCoupon").onclick=async()=>{let code=$("#couponInput").value.trim().toUpperCase();if(!code)return;if(!db){toast("Купоны заработают после подключения базы");return}let r=await db.from("coupons").select("*").eq("code",code).eq("is_active",true).maybeSingle();if(r.data){coupon=r.data;toast("Купон применён");openCart()}else toast("Купон не найден или неактивен")};
 $("#checkout").onclick=checkout;
}
function checkout(){
 const total=cart.reduce((s,x)=>s+x.price*x.qty,0)*(coupon?1-coupon.discount_percent/100:1);
 modal(`<h2>Оформление заказа</h2><p class="muted">Переведите точную сумму по реквизитам. После отправки заявки заказ будет ожидать ручной проверки.</p>
 <div class="admin-card"><b>Получатель:</b> ${esc(CONFIG.paymentRecipient)}<br><b>Номер:</b> ${esc(CONFIG.paymentNumber)}<br><b>Сумма:</b> ${money(total)}</div>
 <div class="field">Выберите банк<select id="bank"><option>Агропромбанк (АПБ)</option><option>Эксимбанк</option></select></div>
 <div class="field">Ваш Telegram / контакт (необязательно)<input id="contact" placeholder="@username"></div>
 <div class="field">Комментарий к заказу<textarea id="orderNote" placeholder="Дополнительная информация"></textarea></div>
 <p class="status">⏳ На оплату отводится 15 минут</p><p id="timer" class="muted">15:00</p>
 <div class="modal-actions"><button class="gold-btn" id="paid">Я оплатил — отправить заявку</button><button class="secondary" id="copyOrder">Скопировать текст для Telegram</button></div>
 <p class="muted">Нажатие кнопки не подтверждает поступление денег. Статус изменится после проверки администратором.</p>`);
 let seconds=900;let interval=setInterval(()=>{seconds--;let el=$("#timer");if(!el){clearInterval(interval);return}el.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;if(seconds<=0){clearInterval(interval);el.textContent="Время оплаты истекло — можно отправить заявку администратору."}},1000);
 const orderText=()=>`ЗАКАЗ DONATE LUNAR\nПокупатель: ${user?.email||"Гость"}\nБанк: ${$("#bank")?.value||""}\nПолучатель: ${CONFIG.paymentRecipient}\nНомер перевода: ${CONFIG.paymentNumber}\nСумма: ${money(total)}\nТовары:\n${cart.map(x=>`• ${x.name} — ${x.variant} — ${money(x.price)}${x.note?" ("+x.note+")":""}`).join("\n")}\nКонтакт: ${$("#contact")?.value||"не указан"}\nКомментарий: ${$("#orderNote")?.value||"—"}\nСтатус: ожидает ручной проверки оплаты.`;
 $("#copyOrder").onclick=async()=>{await navigator.clipboard.writeText(orderText());toast("Текст заказа скопирован")};
 $("#paid").onclick=async()=>{
  let orderId="DL-"+Date.now().toString().slice(-8),status="pending";
  if(db&&user){let r=await db.from("orders").insert({user_id:user.id,order_code:orderId,total_amount:total,bank:$("#bank").value,contact:$("#contact").value,comment:$("#orderNote").value,status,items:cart}).select().single();if(r.error){toast("Не удалось сохранить заказ: "+r.error.message);return}orderId=r.data.order_code}
  else if(db&&!user){toast("Войдите в аккаунт, чтобы сохранить заказ в истории");return}
  let msg=orderText().replace("ЗАКАЗ DONATE LUNAR","ЗАКАЗ DONATE LUNAR\nНомер заказа: "+orderId);
  await navigator.clipboard?.writeText(msg).catch(()=>{});
  let url=`https://t.me/${CONFIG.telegram}?text=${encodeURIComponent(msg)}`;
  window.open(url,"_blank");cart=[];coupon=null;render();clearInterval(interval);closeModal();toast("Заявка подготовлена. Ожидает проверки оплаты.");
 };
}
async function authModal(mode="login"){
 modal(`<h2>${mode==="signup"?"Создать аккаунт":"Вход в аккаунт"}</h2><div class="field">Email<input id="authEmail" type="email" placeholder="name@example.com"></div><div class="field">Пароль<input id="authPass" type="password" placeholder="Не менее 6 символов"></div><button class="gold-btn" id="authGo">${mode==="signup"?"Зарегистрироваться":"Войти"}</button><p class="muted">${mode==="signup"?"Уже есть аккаунт?":"Нет аккаунта?"} <a href="#" id="authSwitch">${mode==="signup"?"Войти":"Зарегистрироваться"}</a></p>`);
 $("#authSwitch").onclick=e=>{e.preventDefault();authModal(mode==="signup"?"login":"signup")};
 $("#authGo").onclick=async()=>{let email=$("#authEmail").value.trim(),password=$("#authPass").value;if(!email||password.length<6){toast("Введите email и пароль от 6 символов");return}if(!db){toast("Сначала подключите Supabase по инструкции в README");return}
 let r=mode==="signup"?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
 if(r.error){toast(r.error.message);return}user=r.data.user;await loadProfile();closeModal();updateAuth();toast(mode==="signup"?"Аккаунт создан. Проверьте почту, если включено подтверждение.":"Вы вошли");}
}
async function loadProfile(){if(!db||!user)return;let r=await db.from("profiles").select("*").eq("id",user.id).maybeSingle();profile=r.data}
function updateAuth(){$("#authTop").textContent=user?"Профиль":"Войти"}
async function openProfile(){
 if(!user){authModal();return}
 await loadProfile();
 modal(`<h2>Профиль</h2><p>${esc(user.email)}</p><p class="muted">${profile?.is_admin?"Администратор":"Покупатель"}</p><div class="modal-actions"><button class="secondary" id="myOrders">Мои заказы</button>${profile?.is_admin?'<button class="gold-btn" id="adminOpen">Админ-панель</button>':""}<button class="secondary" id="logout">Выйти</button></div>`);
 $("#myOrders").onclick=openOrders;if($("#adminOpen"))$("#adminOpen").onclick=openAdmin;
 $("#logout").onclick=async()=>{await db.auth.signOut();user=null;profile=null;updateAuth();closeModal();toast("Вы вышли из аккаунта")};
}
async function openOrders(){
 if(!user){authModal();return}if(!db){modal("<h2>Мои заказы</h2><p class='muted'>Подключите Supabase, чтобы сохранять и отслеживать заказы.</p>");return}
 let r=await db.from("orders").select("*").order("created_at",{ascending:false});if(r.error){toast(r.error.message);return}
 modal(`<h2>Мои заказы</h2>${r.data.length?r.data.map(o=>`<div class="admin-card"><b>${esc(o.order_code)}</b> · ${money(o.total_amount)}<p class="muted">${new Date(o.created_at).toLocaleString("ru-RU")}</p><span class="status">${statusName(o.status)}</span></div>`).join(""):"<p class='muted'>Заказов пока нет.</p>"}`);
}
function statusName(s){return ({pending:"Ожидает проверки оплаты",paid:"Оплата подтверждена",processing:"В обработке",completed:"Выполнен",rejected:"Отклонён"})[s]||s}
async function openAdmin(){
 if(!profile?.is_admin){toast("Нет доступа");return}
 modal(`<h2>Админ-панель</h2><div class="admin-grid">
 <button class="admin-card" id="addCat">＋ Категория</button><button class="admin-card" id="addProd">＋ Товар</button>
 <button class="admin-card" id="addCoupon">％ Купон / акция</button><button class="admin-card" id="addTask">✓ Задание</button>
 <button class="admin-card" id="addCode">⌁ Код пополнения</button><button class="admin-card" id="manageOrders">◇ Заказы</button></div><p class="muted">Изменения сохраняются в общей базе Supabase и доступны посетителям сайта.</p>`);
 $("#addCat").onclick=()=>adminForm("category");$("#addProd").onclick=()=>adminForm("product");$("#addCoupon").onclick=()=>adminForm("coupon");$("#addTask").onclick=()=>adminForm("task");$("#addCode").onclick=()=>adminForm("code");$("#manageOrders").onclick=adminOrders;
}
function adminForm(type){
 const forms={
 category:["Новая категория",'<div class="field">Название<input id="fName"></div>'],
 product:["Новый товар",'<div class="field">Название<input id="fName"></div><div class="field">Категория<input id="fCategory" placeholder="Точное название категории"></div><div class="field">Иконка / emoji<input id="fIcon" value="🎁"></div><div class="field">Описание<input id="fDesc"></div><div class="field">Цена от, руб.<input id="fPrice" type="number"></div><label><input id="fFeatured" type="checkbox"> Показывать в популярных</label>'],
 coupon:["Купон / акция",'<div class="field">Код купона<input id="fCode"></div><div class="field">Скидка (%)<input id="fDiscount" type="number" min="1" max="90"></div><label><input id="fActive" type="checkbox" checked> Активен</label>'],
 task:["Задание",'<div class="field">Название задания<input id="fName"></div><div class="field">Описание<input id="fDesc"></div><div class="field">Бонус, руб.<input id="fReward" type="number"></div>'],
 code:["Код пополнения",'<div class="field">Код<input id="fCode"></div><div class="field">Номинал / бонус<input id="fReward" type="number"></div><div class="field">Описание<input id="fDesc"></div>']
 };
 let [title,fields]=forms[type];modal(`<h2>${title}</h2>${fields}<button class="gold-btn" id="saveAdmin">Сохранить</button>`);
 $("#saveAdmin").onclick=async()=>{
  if(!db){toast("Нет подключения к базе");return}let data,table;
  if(type==="category"){table="categories";data={name:$("#fName").value,sort_order:categories.length}}
  if(type==="product"){table="products";data={name:$("#fName").value,category:$("#fCategory").value,icon:$("#fIcon").value,description:$("#fDesc").value,price:Number($("#fPrice").value),featured:$("#fFeatured").checked,is_active:true}}
  if(type==="coupon"){table="coupons";data={code:$("#fCode").value.toUpperCase(),discount_percent:Number($("#fDiscount").value),is_active:$("#fActive").checked}}
  if(type==="task"){table="promo_tasks";data={title:$("#fName").value,description:$("#fDesc").value,reward_amount:Number($("#fReward").value),is_active:true}}
  if(type==="code"){table="redemption_codes";data={code:$("#fCode").value.toUpperCase(),value:Number($("#fReward").value),description:$("#fDesc").value,is_redeemed:false}}
  let r=await db.from(table).insert(data);if(r.error){toast(r.error.message);return}toast("Сохранено");await loadData();openAdmin();
 };
}
async function adminOrders(){
 let r=await db.from("orders").select("*").order("created_at",{ascending:false});if(r.error){toast(r.error.message);return}
 modal(`<h2>Управление заказами</h2>${r.data.map(o=>`<div class="admin-card"><b>${esc(o.order_code)}</b> · ${money(o.total_amount)}<p class="muted">${esc(o.bank)} · ${esc(o.contact||"")}</p><span class="status">${statusName(o.status)}</span><div class="modal-actions"><select data-status="${o.id}"><option value="pending">Ожидает проверки</option><option value="paid">Оплата подтверждена</option><option value="processing">В обработке</option><option value="completed">Выполнен</option><option value="rejected">Отклонён</option></select><button class="secondary" data-update="${o.id}">Обновить статус</button></div></div>`).join("")||"<p>Заказов нет.</p>"}`);
 document.querySelectorAll("[data-update]").forEach(b=>b.onclick=async()=>{let id=b.dataset.update,status=document.querySelector(`[data-status="${id}"]`).value;let u=await db.from("orders").update({status}).eq("id",id);if(u.error)toast(u.error.message);else{toast("Статус обновлён");adminOrders()}});
}
$("#modalClose").onclick=closeModal;$("#modalOverlay").onclick=e=>{if(e.target.id==="modalOverlay")closeModal()};
$("#searchToggle").onclick=()=>$("#searchRow").classList.toggle("show");
$("#searchInput").oninput=render;
$("#categoryFilters").onclick=e=>{let b=e.target.closest("[data-cat]");if(b){activeCategory=b.dataset.cat;render()}};
document.addEventListener("click",e=>{let p=e.target.closest("[data-product]");if(p)openProduct(p.dataset.product)});
$("#cartNav").onclick=openCart;$("#profileNav").onclick=openProfile;$("#authTop").onclick=openProfile;$("#ordersNav").onclick=openOrders;
document.querySelectorAll(".dock-item[data-target]").forEach(b=>b.onclick=()=>{document.getElementById(b.dataset.target==="top"?"popular":b.dataset.target).scrollIntoView({behavior:"smooth"});document.querySelectorAll(".dock-item").forEach(x=>x.classList.remove("active"));b.classList.add("active")});
$("#steamAdd").onclick=()=>{let login=$("#steamLogin").value.trim(),amount=Number($("#steamAmount").value);if(!login||amount<1||amount>206){toast("Введите логин Steam и сумму от 1 до 206 $");return}let p=products.find(x=>x.id==="steam");if(!p){toast("Товар Steam не найден");return}cart.push({id:"steam",name:"Пополнение Steam",variant:`${amount} $ · логин ${login}`,price:amount*Number(p.price),note:`Логин: ${login}`,qty:1});render();toast("Steam добавлен в корзину")};
(async()=>{if(db){let {data}=await db.auth.getSession();user=data.session?.user||null;if(user)await loadProfile();db.auth.onAuthStateChange(async(_event,session)=>{user=session?.user||null;if(user)await loadProfile();updateAuth()})}updateAuth();await loadData()})();
