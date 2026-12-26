const productsEl=document.getElementById("products");
const categoriesEl=document.getElementById("categories");
const searchEl=document.getElementById("search");
const sortEl=document.getElementById("sort");
const errorEl=document.getElementById("error");

let allProducts=[];
let activeCategory="all";
let cart=JSON.parse(localStorage.getItem("cart"))||[];
let orders=JSON.parse(localStorage.getItem("orders"))||[];
let user=JSON.parse(localStorage.getItem("user"))||null;

function toast(msg){
  const t=document.getElementById("toast");
  t.textContent=msg;t.classList.remove("hidden");
  setTimeout(()=>t.classList.add("hidden"),2000);
}
function closeModal(id){document.getElementById(id).classList.add("hidden")}
function openModal(id){document.getElementById(id).classList.remove("hidden")}

function updateAuth(){
  document.getElementById("authBtn").textContent=user?`Hi, ${user.name} (Logout)`:"Login";
}
document.getElementById("authBtn").onclick=()=>{
  if(user){user=null;localStorage.removeItem("user");updateAuth();toast("Logged out");}
  else openModal("authModal");
};
function login(){
  const name=document.getElementById("name").value.trim();
  const email=document.getElementById("email").value.trim();
  const password=document.getElementById("password").value.trim();
  if(!name||!email||!password) return toast("Fill all fields");
  user={name,email};
  localStorage.setItem("user",JSON.stringify(user));
  updateAuth();closeModal("authModal");toast("Login successful");
}

function saveCart(){
  localStorage.setItem("cart",JSON.stringify(cart));
  document.getElementById("cartCount").textContent=cart.reduce((s,i)=>s+i.qty,0);
}
function addToCart(id){
  const item=cart.find(i=>i.id===id);
  if(item) item.qty++;
  else{
    const p=allProducts.find(p=>p.id===id);
    cart.push({id:p.id,title:p.title,price:p.price,qty:1});
  }
  saveCart();toast("Added to cart");
}
function changeQty(id,change){
  const item=cart.find(i=>i.id===id);
  item.qty+=change;
  if(item.qty<=0) cart=cart.filter(i=>i.id!==id);
  saveCart();renderCart();
}
function removeItem(id){
  cart=cart.filter(i=>i.id!==id);
  saveCart();renderCart();
}
function renderCart(){
  const box=document.getElementById("cartItems");
  if(!cart.length){
    box.innerHTML="<p>Cart is empty</p>";
    document.getElementById("cartTotal").textContent="";
    return;
  }
  box.innerHTML=cart.map(i=>`
    <div class="cart-item">
      <div><b>${i.title.slice(0,35)}...</b><br>$${i.price} x ${i.qty}</div>
      <div class="qty">
        <button onclick="changeQty(${i.id},-1)">-</button>
        <button onclick="changeQty(${i.id},1)">+</button>
        <button onclick="removeItem(${i.id})">🗑️</button>
      </div>
    </div>`).join("");
  const total=cart.reduce((s,i)=>s+i.price*i.qty,0);
  document.getElementById("cartTotal").textContent=`Total: $${total.toFixed(2)}`;
}
document.getElementById("cartBtn").onclick=()=>{renderCart();openModal("cartModal")};

function checkout(){
  if(!user) return toast("Please login first");
  if(!cart.length) return toast("Cart is empty");
  const total=cart.reduce((s,i)=>s+i.price*i.qty,0);
  orders.push({id:Date.now(),items:cart,total:total.toFixed(2),date:new Date().toLocaleDateString()});
  localStorage.setItem("orders",JSON.stringify(orders));
  cart=[];saveCart();closeModal("cartModal");
  toast("Order placed successfully 🎉");
}
document.getElementById("ordersBtn").onclick=()=>{
  const box=document.getElementById("orderItems");
  box.innerHTML=orders.length
    ?orders.map(o=>`<div class="cart-item"><span>Order #${o.id}<br>${o.date}</span><b>$${o.total}</b></div>`).join("")
    :"<p>No orders yet</p>";
  openModal("ordersModal");
};

function renderProducts(list){
  productsEl.innerHTML=list.length?list.map(p=>`
    <article class="card">
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p class="category">${p.category}</p>
      <p>⭐ ${p.rating.rate} | <b>$${p.price}</b></p>
      <button onclick="addToCart(${p.id})">Add to Cart</button>
    </article>`).join("")
    :"<p>No products found</p>";
}
function applyFilters(){
  let list=[...allProducts];
  const search=searchEl.value.toLowerCase();
  if(activeCategory!=="all") list=list.filter(p=>p.category===activeCategory);
  if(search) list=list.filter(p=>p.title.toLowerCase().includes(search));
  if(sortEl.value==="low") list.sort((a,b)=>a.price-b.price);
  if(sortEl.value==="high") list.sort((a,b)=>b.price-a.price);
  if(sortEl.value==="rating") list.sort((a,b)=>b.rating.rate-a.rating.rate);
  renderProducts(list);
}
function renderCategories(categories){
  categoriesEl.innerHTML=["all",...categories].map(c=>
    `<button class="${c===activeCategory?'active':''}" data-cat="${c}">${c}</button>`).join("");
  categoriesEl.querySelectorAll("button").forEach(btn=>{
    btn.onclick=()=>{activeCategory=btn.dataset.cat;renderCategories(categories);applyFilters();};
  });
}

async function init(){
  updateAuth();saveCart();
  productsEl.innerHTML=Array(8).fill(`<div class="skeleton"></div>`).join("");
  try{
    const [pRes,cRes]=await Promise.all([
      fetch("https://fakestoreapi.com/products"),
      fetch("https://fakestoreapi.com/products/categories")
    ]);
    if(!pRes.ok||!cRes.ok) throw new Error("API failed");
    allProducts=await pRes.json();
    renderCategories(await cRes.json());
    renderProducts(allProducts);
  }catch(err){
    errorEl.textContent="⚠️ Failed to load products. Check internet and refresh.";
    errorEl.classList.remove("hidden");
    productsEl.innerHTML="";
  }
}
searchEl.addEventListener("input",applyFilters);
sortEl.addEventListener("change",applyFilters);
init();
