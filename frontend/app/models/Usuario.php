<?php

require_once __DIR__ . "/../../config/database.php";

class Usuario {

private $conn;

public function __construct(){
$db = new Database();
$this->conn = $db->conectar();
}

public function buscarPorEmail($email){
    return $this->conn->selectCollection("usuarios")->findOne(["email" => $email]);
}

public function registrar($nombre,$email,$password){
    $result = $this->conn->selectCollection("usuarios")->insertOne([
        "nombre" => $nombre,
        "email" => $email,
        "password" => password_hash($password, PASSWORD_DEFAULT),
        "created_at" => date("Y-m-d H:i:s"),
    ]);

    return $result->getInsertedCount() === 1;
}

}