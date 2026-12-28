<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Login - IPS Alma Vida</title>

<meta name="viewport" content="width=device-width, initial-scale=1">

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">
<link rel="stylesheet" href="/frontend/app/assets/css/responsive.css">
<link rel="icon" href="/frontend/img/icon.png" type="image/png">
<script>
document.addEventListener("contextmenu", function(e){
e.preventDefault();
});
</script>
<style>

body{
background: linear-gradient(135deg,#2FBF71,#0F4C81);
min-height:100vh;
display:flex;
align-items:center;
justify-content:center;
font-family: system-ui,-apple-system,Segoe UI,Roboto;
user-select:none;
-webkit-user-select:none;
-moz-user-select:none;
-ms-user-select:none;
}

.card{
border:none;
border-radius:14px;

background:rgba(255,255,255,0.9);
backdrop-filter:blur(10px);

box-shadow:0 15px 40px rgba(0,0,0,0.25);

animation:fadeIn .6s ease;
}

@keyframes fadeIn{
from{
opacity:0;
transform:translateY(20px);
}
to{
opacity:1;
transform:translateY(0);
}
}

.card-body{
padding:35px;
}

.logo{
width:100%;
display:block;
margin:auto;
margin-bottom:25px;
}

.input-group{
margin-bottom:18px;
}

.input-group-text{
background:#F7FAFC;
border:1px solid #E6E6E6;
border-right:none;
border-radius:8px 0 0 8px;
}

.form-control{
border-radius:0 8px 8px 0;
border:1px solid #E6E6E6;
padding:10px;
}

.form-control:focus{
border-color:#1E6FB8;
box-shadow:0 0 0 0.2rem rgba(30,111,184,0.25);
}

.btn-login{
background:#0F4C81;
border:none;
border-radius:8px;
padding:10px;
font-weight:500;
transition:all .2s;
}

.btn-login:hover{
background:#1E6FB8;
transform:translateY(-1px);
}

.btn-register{
background:#2FBF71;
border:none;
border-radius:8px;
padding:10px;
font-weight:500;
transition:all .2s;
}

.btn-register:hover{
background:#1FA89A;
transform:translateY(-1px);
}

.is-invalid{border-color:#dc3545;}
.is-valid{border-color:#2FBF71;}

.invalid-feedback{
color:#dc3545;
display:none;
font-size:0.85rem;
}

</style>
</head>

<body class="auth-page">

<div class="col-md-4">

<div class="card">

<div class="card-body">

<img class="logo" src="/frontend/img/logo2.png">

<?php if(isset($_GET['error'])): ?>
<div class="alert alert-danger">
Credenciales incorrectas para el correo
<b><?= htmlspecialchars($_GET['email'] ?? '') ?></b>
</div>
<?php endif; ?>

<div id="apiLoginError" class="alert alert-danger d-none" role="alert"></div>

<form id="formLogin" action="/auth/login" method="POST" novalidate>

<input type="hidden" name="token">

<div class="input-group">
<span class="input-group-text">
<i class="bi bi-envelope"></i>
</span>
<input type="email" name="email" class="form-control" placeholder="Correo electrónico" required>
</div>
<div class="invalid-feedback">El email es obligatorio y debe ser válido.</div>

<div class="input-group">
<span class="input-group-text">
<i class="bi bi-lock"></i>
</span>
<input type="password" name="password" class="form-control" placeholder="Contraseña" required>
</div>
<div class="invalid-feedback">La contraseña es obligatoria.</div>

<button type="submit" class="btn btn-login text-white w-100 mt-2">
<i class="bi bi-box-arrow-in-right"></i> Ingresar
</button>

</form>

<hr>

<a href="/register" class="btn btn-register text-white w-100">
<i class="bi bi-person-plus"></i> Crear cuenta
</a>

</div>
</div>

</div>

<script>

document.getElementById('formLogin').addEventListener('submit', function(e){

const form = e.target;
let valido = true;

form.querySelectorAll('input').forEach(input=>{

if(!input.checkValidity()){

input.classList.add('is-invalid');
input.classList.remove('is-valid');

input.parentElement.nextElementSibling.style.display='block';

valido=false;

}else{

input.classList.remove('is-invalid');
input.classList.add('is-valid');

input.parentElement.nextElementSibling.style.display='none';

}

});

if(!valido){
e.preventDefault();
return;
}

e.preventDefault();
const submitButton = form.querySelector('button[type="submit"]');
const errorBox = document.getElementById('apiLoginError');
submitButton.disabled = true;

fetch(new URL('../../../api/login', window.location.href), {
    method: 'POST',
    headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify({
        email: form.elements.email.value,
        password: form.elements.password.value
    })
})
.then(async response => {
    const payload = await response.json();
    if(!response.ok) throw new Error(payload.error?.message || 'No se pudo iniciar sesión.');
    sessionStorage.setItem('apiToken', payload.token);
    // El servidor web solo recibe el token; la contraseña se envía únicamente a la API.
    form.elements.token.value = payload.token;
    form.elements.email.disabled = true;
    form.elements.password.disabled = true;
    window.ipsLoading.showNavigation();
    HTMLFormElement.prototype.submit.call(form);
})
.catch(error => {
    errorBox.textContent = error.message;
    errorBox.classList.remove('d-none');
    submitButton.disabled = false;
});

});

</script>

<script src="/frontend/app/assets/js/api-client.js"></script>
</body>
</html>