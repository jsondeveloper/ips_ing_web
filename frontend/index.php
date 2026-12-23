<?php
require_once __DIR__ . "/app/middleware/auth.php";
?>
<!DOCTYPE html>
<html lang="es">
<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<title>Sistema IPS Alma Vida</title>

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">
<link rel="stylesheet" href="frontend/app/assets/css/responsive.css">
<link rel="icon" href="frontend/img/icon.png" type="image/png">
<script>
document.addEventListener("contextmenu", function(e){
e.preventDefault();
});
</script>
<style>

html,body{
height:100%;
margin:0;
background:#F7FAFC;
font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu;
user-select:none;
-webkit-user-select:none;
-moz-user-select:none;
-ms-user-select:none;
}

/* FOOTER */

footer{
background:linear-gradient(90deg,#7ED957 0%,#2FBF71 25%,#1FA89A 50%,#1E6FB8 75%,#0F4C81 100%);
height:5px;
position:fixed;
bottom:0;
width:100%;
}

/* NAVBAR */

.navbar1{
background:linear-gradient(90deg,#1E6FB8,#0F4C81,#1FA89A,#2FBF71,#7ED957);
height:5px !important;
}

/* SIDEBAR */

.sidebar{
height:calc(100vh - 10px);
background:#FFFFFF;
border-right:1px solid #E6E6E6;
display:flex;
flex-direction:column;

animation:sidebarEntrada .5s ease;
}

@keyframes sidebarEntrada{
from{
opacity:0;
transform:translateX(-40px);
}
to{
opacity:1;
transform:translateX(0);
}
}

/* LOGO */

.logo{
margin-bottom:1rem;
opacity:0;
transform:scale(.9);
animation:logoAnim .6s ease forwards;
}

@keyframes logoAnim{
to{
opacity:1;
transform:scale(1);
}
}

/* MENU */

.sidebar a,
.offcanvas .menu-links a{
color:#333;
text-decoration:none;
display:block;
padding:14px 18px;
font-size:15px;
transition:0.25s;
border-left:3px solid transparent;

opacity:0;
transform:translateX(-15px);
}

/* MENU ESCALONADO */

.sidebar a:nth-child(1){animation:itemMenu .4s .2s forwards;}
.sidebar a:nth-child(2){animation:itemMenu .4s .3s forwards;}
.sidebar a:nth-child(3){animation:itemMenu .4s .4s forwards;}
.sidebar a:nth-child(4){animation:itemMenu .4s .5s forwards;}
.sidebar a:nth-child(5){animation:itemMenu .4s .6s forwards;}

@keyframes itemMenu{
to{
opacity:1;
transform:translateX(0);
}
}

.sidebar a i,
.offcanvas .menu-links a i{
color:#1E6FB8;
margin-right:8px;
}

.sidebar a:hover,
.offcanvas .menu-links a:hover{
background:#F4F8FB;
transform:translateX(3px);
}

.menu-links{
flex:1;
}

.menu-links a.active{
background:#F0F6FC;
border-left:3px solid #1E6FB8;
font-weight:600;
}

/* USUARIO */

.usuario-box{
border-top:1px solid #E6E6E6;
padding:15px 0;
}

.usuario-box .mb-2{
color:#333;
padding:0 18px;
font-size:14px;
}

.logout-link{
display:block;
color:#555;
text-decoration:none;
font-size:14px;
padding:8px 18px;
transition:0.2s;
}

.logout-link:hover{
background:#F4F8FB;
color:#0F4C81;
}

/* IFRAME ANIMADO */

iframe{
width:100%;
height:calc(100vh - 14px);
border:none;
background:white;
}

.offcanvas .logo{
max-width:220px;
max-height:80px;
object-fit:contain;
margin:0;
}

@media (max-width:767px){
.navbar1{
background:#EAF4FB !important;
border-bottom:3px solid #2FBF71;
box-shadow:0 2px 8px rgba(15,76,129,.16);
height:56px !important;
padding:8px 12px;
}

.navbar1 .btn{
background:#F0F6FC;
border-color:#D7E7F5;
color:#0F4C81;
}

iframe{
height:calc(100vh - 56px);
}
}

@media (max-width:767.98px){
body.app-shell{
display:flex;
flex-direction:column;
overflow:hidden;
}

body.app-shell .navbar1{
align-items:center;
display:flex;
gap:.75rem;
min-height:56px;
position:relative;
z-index:1050;
}

.mobile-brand{
align-items:center;
display:flex;
min-width:0;
}

.mobile-brand img{
display:block;
height:40px;
max-width:min(60vw, 180px);
object-fit:contain;
width:auto;
}

body.app-shell > .container-fluid{
flex:1;
height:calc(100vh - 56px);
height:calc(100dvh - 56px);
min-height:0;
padding:0;
}

body.app-shell > .container-fluid > .row{
height:100%;
margin:0;
}

body.app-shell .col-md-10{
height:100%;
max-width:100%;
width:100%;
}

body.app-shell iframe{
display:block;
height:100%;
min-height:0;
}

body.app-shell .offcanvas{
width:min(85vw, 320px);
}

body.app-shell .offcanvas .menu-links a{
align-items:center;
display:flex;
min-height:48px;
opacity:1;
transform:none;
}
}

</style>
</head>

<body class="app-shell">
<div id="ipsLoadingOverlay" class="ips-loading-overlay is-visible" aria-hidden="false">
<div class="ips-loading-card" role="status" aria-live="polite">
<span class="ips-loading-spinner" aria-hidden="true"></span>
<span>Cargando...</span>
</div>
</div>

<nav class="navbar1">

<button class="btn btn-light d-md-none me-3"
data-bs-toggle="offcanvas"
data-bs-target="#menu"
aria-controls="menu"
aria-label="Abrir menú de navegación">

<i class="bi bi-list"></i>

</button>
<span class="mobile-brand d-md-none">
<img src="/frontend/img/logo2.png" alt="IPS Alma Vida">
</span>

</nav>

<div class="offcanvas offcanvas-start d-md-none" tabindex="-1" id="menu" aria-labelledby="menuTitulo">
<div class="offcanvas-header">
<img class="logo" src="frontend/img/logo1.png" alt="IPS Alma Vida">
<h5 class="offcanvas-title" id="menuTitulo">Navegación</h5>
<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar menú"></button>
</div>
<div class="offcanvas-body d-flex flex-column p-0">
<div class="menu-links flex-grow-1">
<a href="/frontend/app/views/dashboard/index.php" target="contenido"><i class="bi bi-speedometer2"></i> Dashboard</a>
<a href="/frontend/app/views/empresas/listar.php" target="contenido"><i class="bi bi-building"></i> Empresas</a>
<a href="/frontend/app/views/pacientes/listar.php" target="contenido"><i class="bi bi-person"></i> Pacientes</a>
<a href="/frontend/app/views/citas/listar.php" target="contenido"><i class="bi bi-clock-history"></i> Citas</a>
<a href="/frontend/app/views/dashboard/calendario.php" target="contenido"><i class="bi bi-calendar3"></i> Calendario</a>
</div>
<div class="usuario-box">
<div class="mb-2"><i class="bi bi-person-circle"></i> <b><?= htmlspecialchars($_SESSION['usuario']) ?></b></div>
<a href="/logout" class="logout-link"><i class="bi bi-box-arrow-right"></i> Cerrar sesión</a>
</div>
</div>
</div>

<div class="container-fluid">
<div class="row">

<div class="col-md-2 sidebar d-none d-md-flex">

<img class="logo" src="frontend/img/logo1.png">

<div class="menu-links">

<a href="frontend/app/views/dashboard/index.php" target="contenido">
<i class="bi bi-speedometer2"></i> Dashboard
</a>

<a href="frontend/app/views/empresas/listar.php" target="contenido">
<i class="bi bi-building"></i> Empresas
</a>

<a href="frontend/app/views/pacientes/listar.php" target="contenido">
<i class="bi bi-person"></i> Pacientes
</a>

<a href="frontend/app/views/citas/listar.php" target="contenido">
<i class="bi bi-clock-history"></i> Citas
</a>

<a href="frontend/app/views/dashboard/calendario.php" target="contenido">
<i class="bi bi-calendar3"></i> Calendario
</a>

</div>

<div class="usuario-box">

<div class="mb-2">
<i class="bi bi-person-circle"></i>
<b><?= htmlspecialchars($_SESSION['usuario']) ?></b>
</div>

<a href="/logout" class="logout-link">
<i class="bi bi-box-arrow-right"></i> Cerrar sesión
</a>

</div>

</div>

<div class="col-md-10 p-0">

<iframe
name="contenido"
src="frontend/app/views/dashboard/index.php">
</iframe>

</div>

</div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script src="frontend/app/assets/js/api-client.js"></script>

<script>

const links=document.querySelectorAll('.menu-links a');
const iframe=document.querySelector('iframe[name="contenido"]');
const mobileMenu=document.getElementById('menu');

mobileMenu.querySelectorAll('.menu-links a').forEach(link=>{
link.addEventListener('click',event=>{
event.preventDefault();

const destination=new URL(link.href,window.location.href);
if(destination.origin !== window.location.origin) return;

ipsLoading.showNavigation();
iframe.src=destination.href;
bootstrap.Offcanvas.getOrCreateInstance(mobileMenu).hide();
});
});

window.addEventListener('message',event=>{
if(event.origin !== window.location.origin
|| event.source !== iframe.contentWindow
|| event.data?.type !== 'ips-loading:navigate'){
return;
}

ipsLoading.showNavigation();
});

if(iframe.contentDocument
&& iframe.contentDocument.readyState === 'complete'
&& iframe.contentWindow.location.href !== 'about:blank'){
ipsLoading.hideNavigation();
}else{
ipsLoading.showNavigation();
}

/* CUANDO CARGA UNA PAGINA */

iframe.addEventListener('load',()=>{
if(iframe.contentWindow.location.href === 'about:blank') return;

ipsLoading.hideNavigation();

const src=iframe.contentWindow.location.pathname;

links.forEach(link=>link.classList.remove('active'));

links.forEach(link=>{

if(src.endsWith(link.getAttribute('href').replace(/^.*\/app\//,''))){
link.classList.add('active');
}

});

});

document.querySelectorAll('a[href="/logout"]').forEach(link=>{
link.addEventListener('click',event=>{
const token=sessionStorage.getItem('apiToken');
if(!token){
sessionStorage.removeItem('apiToken');
return;
}

event.preventDefault();
ipsLoading.showNavigation();
ipsApi.request('logout',{method:'POST'})
.catch(error=>console.error('No se pudo invalidar el token API:',error))
.finally(()=>{
sessionStorage.removeItem('apiToken');
window.location.assign(link.href);
});
});
});

</script>

<footer></footer>

</body>
</html>
