<?php
require_once __DIR__ . "/../../config/database.php";

class Cita {

    private $conn;

    public function __construct(){
        $db = new Database();
        $this->conn = $db->conectar();
    }

    public function listar(?array $pacientes = null){
        if ($pacientes === null) {
            $pipeline = [
                ['$sort' => ['fecha_cita' => -1]],
                ['$lookup' => [
                    'from' => 'pacientes',
                    'let' => ['pacienteId' => '$paciente_id'],
                    'pipeline' => [
                        ['$match' => ['$expr' => ['$eq' => [
                            ['$toString' => '$_id'],
                            ['$toString' => '$$pacienteId'],
                        ]]]],
                        ['$project' => ['nombre_completo' => 1, 'empresa_id' => 1]],
                    ],
                    'as' => 'pacienteDoc',
                ]],
                ['$unwind' => ['path' => '$pacienteDoc', 'preserveNullAndEmptyArrays' => true]],
                ['$lookup' => [
                    'from' => 'empresas',
                    'let' => ['empresaId' => '$pacienteDoc.empresa_id'],
                    'pipeline' => [
                        ['$match' => ['$expr' => ['$eq' => [
                            ['$toString' => '$_id'],
                            ['$toString' => '$$empresaId'],
                        ]]]],
                        ['$project' => ['nombre' => 1]],
                    ],
                    'as' => 'empresaDoc',
                ]],
                ['$unwind' => ['path' => '$empresaDoc', 'preserveNullAndEmptyArrays' => true]],
                ['$addFields' => [
                    'nombre_completo' => ['$ifNull' => ['$pacienteDoc.nombre_completo', null]],
                    'empresa' => ['$ifNull' => ['$empresaDoc.nombre', null]],
                ]],
                ['$project' => ['pacienteDoc' => 0, 'empresaDoc' => 0]],
            ];

            $citas = [];
            foreach ($this->conn->selectCollection("citas")->aggregate($pipeline) as $cita) {
                $citas[] = Database::withId($cita);
            }

            return $citas;
        }

        $pacientesPorId = [];
        foreach ($pacientes as $paciente) {
            $pacientesPorId[(string) ($paciente["id"] ?? "")] = [
                "nombre_completo" => $paciente["nombre_completo"] ?? null,
                "empresa" => $paciente["empresa"] ?? null,
            ];
        }

        $citas = [];
        foreach ($this->conn->selectCollection("citas")->find([], ["sort" => ["fecha_cita" => -1]]) as $cita) {
            $documento = Database::withId($cita);
            $paciente = $pacientesPorId[(string) ($documento["paciente_id"] ?? "")] ?? null;
            $documento["nombre_completo"] = $paciente["nombre_completo"] ?? null;
            $documento["empresa"] = $paciente["empresa"] ?? null;
            $citas[] = $documento;
        }

        return $citas;
    }

    public function insertar($data){
        $this->conn->selectCollection("citas")->insertOne([
            "paciente_id" => (string) $data["paciente"],
            "tipo_examen" => $data["examen"],
            "fecha_cita" => $data["fecha"],
            "creado_en" => date("Y-m-d H:i:s"),
        ]);
    }

    public function obtener($id){
        $cita = $this->conn->selectCollection("citas")->findOne([
            "_id" => Database::objectId((string) $id),
        ]);

        return $cita === null ? null : $this->enriquecer($cita);
    }

    public function actualizar($data){
        $this->conn->selectCollection("citas")->updateOne(
            ["_id" => Database::objectId((string) $data["id"])],
            ['$set' => [
                "paciente_id" => (string) $data["paciente"],
                "tipo_examen" => $data["examen"],
                "fecha_cita" => $data["fecha"],
            ]]
        );
    }

    public function eliminar($id){
        $this->conn->selectCollection("citas")->deleteOne([
            "_id" => Database::objectId((string) $id),
        ]);
    }

    public function obtenerHorasOcupadas($fecha, $tipo_examen){
        $citas = $this->conn->selectCollection("citas")->find([
            "fecha_cita" => [
                '$gte' => $fecha . " 00:00:00",
                '$lt' => $fecha . " 24:00:00",
            ],
            "tipo_examen" => $tipo_examen,
        ], ["projection" => ["fecha_cita" => 1]]);

        $horas = [];
        foreach ($citas as $cita) {
            $horas[] = substr($cita["fecha_cita"], 11, 5);
        }

        return $horas;
    }

    private function enriquecer(array $cita): array
    {
        $documento = Database::withId($cita);
        $paciente = $this->conn->selectCollection("pacientes")->findOne([
            "_id" => Database::objectId($documento["paciente_id"]),
        ]);
        $documento["nombre_completo"] = $paciente["nombre_completo"] ?? null;

        $empresa = $paciente && !empty($paciente["empresa_id"])
            ? $this->conn->selectCollection("empresas")->findOne([
                "_id" => Database::objectId($paciente["empresa_id"]),
            ])
            : null;
        $documento["empresa"] = $empresa["nombre"] ?? null;

        return $documento;
    }

}