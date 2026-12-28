<?php

/**
 * Los formularios crear/editar son fragmentos que listar.php carga en un modal
 * y envía a la API. Si se abren directamente, se vuelve al listado.
 */
if (in_array($_SERVER['HTTP_SEC_FETCH_DEST'] ?? '', ['document', 'iframe'], true)) {
    header('Location: listar.php');
    exit;
}
