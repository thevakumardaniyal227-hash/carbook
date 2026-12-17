(()=>{'use strict';
const $=id=>document.getElementById(id), money=n=>'LKR '+Number(n).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2});
const fleet=[
{id:1,name:'Toyota Aqua',type:'Hatchback',gear:'Automatic',seats:5,price:8500,emoji:'🚗',fuel:'Hybrid'},
{id:2,name:'Honda Civic',type:'Sedan',gear:'Automatic',seats:5,price:12500,emoji:'🚘',fuel:'Petrol'},
{id:3,name:'Toyota Prius',type:'Sedan',gear:'Automatic',seats:5,price:11000,emoji:'🚙',fuel:'Hybrid'},
{id:4,name:'Suzuki Alto',type:'Hatchback',gear:'Manual',seats:4,price:5500,emoji:'🚗',fuel:'Petrol'},
{id:5,name:'Toyota Rush',type:'SUV',gear:'Automatic',seats:7,price:16000,emoji:'🚙',fuel:'Petrol'},
{id:6,name:'Kia Sportage',type:'SUV',gear:'Automatic',seats:5,price:18500,emoji:'🚕',fuel:'Petrol'},
{id:7,name:'Nissan Caravan',type:'Van',gear:'Manual',seats:10,price:22000,emoji:'🚐',fuel:'Diesel'},
{id:8,name:'Honda Fit',type:'Hatchback',gear:'Automatic',seats:5,price:7800,emoji:'🚘',fuel:'Hybrid'},
{id:9,name:'Toyota Axio',type:'Sedan',gear:'Automatic',seats:5,price:9500,emoji:'🚗',fuel:'Hybrid'}
];
const read=()=>{try{return JSON.parse(localStorage.getItem('jekidrive_bookings')||'[]')}catch{return[]}};
let bookings=read(),selected=null;
const save=()=>localStorage.setItem('jekidrive_bookings',JSON.stringify(bookings));
const toast=msg=>{const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function datesValid(a,b){return a&&b&&new Date(a+'T00:00:00')>=new Date(new Date().toDateString())&&new Date(b+'T00:00:00')>new Date(a+'T00:00:00')}
function days(a,b){return Math.max(1,Math.ceil((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000))}
function render(){const q=$('search').value.toLowerCase(),type=$('type').value,gear=$('gear').value;const list=fleet.filter(c=>(c.name+' '+c.type).toLowerCase().includes(q)&&(type==='All'||c.type===type)&&(gear==='All'||c.gear===gear));$('cars').innerHTML=list.map(c=>`<article class="car-card"><div class="car-visual"><span class="car-type">${c.type}</span>${c.emoji}</div><div class="car-info"><h3>${c.name}</h3><div class="car-meta"><span>⚙ ${c.gear}</span><span>♙ ${c.seats} Seats</span><span>⛽ ${c.fuel}</span></div><div class="car-bottom"><div class="price"><b>${money(c.price)}</b><small>per day · sample rate</small></div><button class="book-btn" data-book="${c.id}">Book now →</button></div></div></article>`).join('')||'<div class="empty">No cars match your search. Try another filter.</div>';
document.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',()=>openBooking(Number(b.dataset.book))));renderBookings();}
function openBooking(id){selected=fleet.find(c=>c.id===id);if(!selected)return;$('carId').value=id;$('chosenCar').textContent=selected.name;$('bookLocation').value=$('location').value;$('bookPickup').value=$('pickup').value;$('bookReturn').value=$('return').value;updateEstimate();$('bookingDialog').showModal();}
function updateEstimate(){const a=$('bookPickup').value,b=$('bookReturn').value;$('estimate').textContent=selected&&datesValid(a,b)?`Estimated rental: ${money(selected.price*days(a,b))} (${days(a,b)} day${days(a,b)>1?'s':''})`:'Select valid pick-up and return dates to see an estimate.';}
function renderBookings(){bookings=read();$('bookingList').innerHTML=bookings.length?bookings.slice().reverse().map(b=>`<div class="booking-item"><div><b>${esc(b.car)} · ${esc(b.customer)}</b><small>${esc(b.reference)} · ${esc(b.pickup)} to ${esc(b.return)} · ${esc(b.location)}</small></div><span class="status">Request saved · ${money(b.estimate)}</span></div>`).join(''):'<div class="empty">No booking requests yet. Select a car to make your first request.</div>';}
$('search').addEventListener('input',render);$('type').addEventListener('change',render);$('gear').addEventListener('change',render);
$('searchCars').addEventListener('click',()=>{if($('pickup').value&&$('return').value&&!datesValid($('pickup').value,$('return').value)){toast('Please choose a return date after pick-up date.');return;}$('fleet').scrollIntoView({behavior:'smooth'});render();});
$('pickup').addEventListener('change',()=>{if($('pickup').value)$('return').min=$('pickup').value;});$('bookPickup').addEventListener('change',()=>{$('bookReturn').min=$('bookPickup').value;updateEstimate()});$('bookReturn').addEventListener('change',updateEstimate);
$('bookingForm').addEventListener('submit',e=>{e.preventDefault();const name=$('name').value.trim(),phone=$('phone').value.trim(),email=$('email').value.trim(),a=$('bookPickup').value,b=$('bookReturn').value;if(!name||!phone||!email){toast('Please complete all required details.');return}if(!datesValid(a,b)){toast('Choose valid future dates. Return must be after pick-up.');return}const booking={reference:'JD-'+Date.now().toString().slice(-7),car:selected.name,carId:selected.id,customer:name,phone,email,location:$('bookLocation').value,pickup:a,return:b,estimate:selected.price*days(a,b),created:new Date().toISOString()};bookings.push(booking);save();$('bookingDialog').close();$('bookingForm').reset();renderBookings();toast('Booking request saved in this browser.');$('bookings').scrollIntoView({behavior:'smooth'});});
$('closeDialog').addEventListener('click',()=>$('bookingDialog').close());$('clearBookings').addEventListener('click',()=>{if(!bookings.length){toast('No booking history to clear.');return}if(confirm('Clear all saved booking requests from this browser?')){bookings=[];save();renderBookings();toast('Booking history cleared.')}});
$('theme').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('jekidrive_dark',document.body.classList.contains('dark')?'1':'0')});if(localStorage.getItem('jekidrive_dark')==='1')document.body.classList.add('dark');
const min=new Date().toISOString().slice(0,10);$('pickup').min=min;$('return').min=min;$('bookPickup').min=min;$('bookReturn').min=min;
render();
})();