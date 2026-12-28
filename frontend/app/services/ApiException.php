<?php

/** Error devuelto por la API REST (o fallo al comunicarse con ella). */
class ApiException extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message, $status);
    }
}
