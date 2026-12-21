<?php

require_once __DIR__ . "/../../config/database.php";

class Paciente{

private $conn;

public function __construct(){
$db = new Database();
$this->conn = $db->conectar();
}

public function listar(?array $empresas = null){
    $empresasPorId = [];
    if ($empresas === null) {
        foreach ($this->conn->selectCollection("empresas")->find([], ["projection" => ["nombre" => 1]]) as $empresa) {
            $empresasPorId[(string) $empresa["_id"]] = $empresa["nombre"];
        }
    } else {
        foreach ($empresas as $empresa) {
            $empresasPorId[(string) ($empresa["id"] ?? "")] = $empresa["nombre"] ?? null;
        }
    }

    $pacientes = [];
    foreach ($this->conn->selectCollection("pacientes")->find([], ["sort" => ["nombre_completo" => 1]]) as $paciente) {
        $documento = Database::withId($paciente);
        $documento["empresa"] = $empresasPorId[$documento["empresa_id"] ?? ""] ?? null;
        $pacientes[] = $documento;
    }

    return $pacientes;
}


public function insertar($data){
    $this->conn->selectCollection("pacientes")->insertOne([
        "nombre_completo" => $data["nombre"],
        "tipo_documento" => $data["tipo_documento"] ?: null,
        "numero_documento" => $data["documento"] ?: null,
        "empresa_id" => $data["empresa_id"] ? (string) $data["empresa_id"] : null,
        "direccion" => $data["direccion"] ?: null,
        "telefono" => $data["telefono"] ?: null,
        "celular" => $data["celular"] ?: null,
        "fecha_nacimiento" => $data["fecha"] ?: null,
        "edad" => $data["edad"] !== "" ? (int) $data["edad"] : null,
        "eps" => $data["eps"] ?: null,
        "contacto_emergencia" => $data["contacto"] ?: null,
        "parentesco" => $data["parentesco"] ?: null,
        "creado_en" => date("Y-m-d H:i:s"),
    ]);
}


public function obtener($id){
    return Database::withId($this->conn->selectCollection("pacientes")->findOne([
        "_id" => Database::objectId((string) $id),
    ]));
}


public function actualizar($data){
    $this->conn->selectCollection("pacientes")->updateOne(
        ["_id" => Database::objectId((string) $data["id"])],
        ['$set' => [
            "nombre_completo" => $data["nombre"],
            "tipo_documento" => $data["tipo_documento"] ?: null,
            "numero_documento" => $data["documento"] ?: null,
            "empresa_id" => $data["empresa_id"] ? (string) $data["empresa_id"] : null,
            "direccion" => $data["direccion"] ?: null,
            "telefono" => $data["telefono"] ?: null,
            "celular" => $data["celular"] ?: null,
            "fecha_nacimiento" => $data["fecha"] ?: null,
            "edad" => $data["edad"] !== "" ? (int) $data["edad"] : null,
            "eps" => $data["eps"] ?: null,
            "contacto_emergencia" => $data["contacto"] ?: null,
            "parentesco" => $data["parentesco"] ?: null,
        ]]
    );
}


public function eliminar($id){
    $patientId = (string) $id;
    $this->conn->selectCollection("citas")->deleteMany(["paciente_id" => $patientId]);
    $this->conn->selectCollection("pacientes")->deleteOne([
        "_id" => Database::objectId($patientId),
    ]);
}

}