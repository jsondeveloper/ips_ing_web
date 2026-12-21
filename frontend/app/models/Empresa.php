<?php
require_once __DIR__ . "/../../config/database.php";

class Empresa {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->conectar();
    }

    public function listar() {
        $empresas = [];
        foreach ($this->conn->selectCollection("empresas")->find([], ["sort" => ["nombre" => 1]]) as $empresa) {
            $empresas[] = Database::withId($empresa);
        }

        return $empresas;
    }

    public function listarConEmpleados() {
        $empresas = [];
        $pacientes = $this->conn->selectCollection("pacientes");
        $cantidadesPorEmpresa = [];

        foreach ($pacientes->find([], ["projection" => ["empresa_id" => 1]]) as $paciente) {
            $empresaId = (string) ($paciente["empresa_id"] ?? "");
            if ($empresaId !== "") {
                $cantidadesPorEmpresa[$empresaId] = ($cantidadesPorEmpresa[$empresaId] ?? 0) + 1;
            }
        }

        foreach ($this->conn->selectCollection("empresas")->find([], ["sort" => ["nombre" => 1]]) as $empresa) {
            $documento = Database::withId($empresa);
            $documento["cantidad_empleados"] = $cantidadesPorEmpresa[$documento["id"]] ?? 0;
            $empresas[] = $documento;
        }

        return $empresas;
    }

    public function insertar($data) {
        $this->conn->selectCollection("empresas")->insertOne([
            "nombre" => $data["nombre"],
            "nit" => $data["nit"] ?: null,
            "direccion" => $data["direccion"] ?: null,
            "telefono" => $data["telefono"] ?: null,
            "creado_en" => date("Y-m-d H:i:s"),
        ]);
    }

    public function obtener($id) {
        return Database::withId($this->conn->selectCollection("empresas")->findOne([
            "_id" => Database::objectId((string) $id),
        ]));
    }

    public function actualizar($data) {
        $this->conn->selectCollection("empresas")->updateOne(
            ["_id" => Database::objectId((string) $data["id"])],
            ['$set' => [
                "nombre" => $data["nombre"],
                "nit" => $data["nit"] ?: null,
                "direccion" => $data["direccion"] ?: null,
                "telefono" => $data["telefono"] ?: null,
            ]]
        );
    }

    public function eliminar($id) {
        $companyId = (string) $id;
        $this->conn->selectCollection("pacientes")->updateMany(
            ["empresa_id" => $companyId],
            ['$set' => ["empresa_id" => null]]
        );
        $this->conn->selectCollection("empresas")->deleteOne([
            "_id" => Database::objectId($companyId),
        ]);
    }
}
?>