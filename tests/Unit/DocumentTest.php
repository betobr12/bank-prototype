<?php

namespace Tests\Unit;

use App\Libraries\Document;
use PHPUnit\Framework\TestCase;

class DocumentTest extends TestCase
{
    public function testValidCpfPasses(): void
    {
        $doc = new Document();
        $doc->cpf_cnpj = '80715999052';

        $this->assertTrue($doc->validateCPF());
        $this->assertTrue($doc->validdateCpfOrCnpj());
    }

    public function testInvalidCpfFails(): void
    {
        $doc = new Document();
        $doc->cpf_cnpj = '11111111111';

        $this->assertFalse($doc->validateCPF());

        $doc->cpf_cnpj = '80715999050';
        $this->assertFalse($doc->validateCPF());
    }

    public function testValidCnpjPasses(): void
    {
        $doc = new Document();
        $doc->cpf_cnpj = '11222333000181';

        $this->assertTrue($doc->validateCNPJ());
        $this->assertTrue($doc->validdateCpfOrCnpj());
    }

    public function testInvalidCnpjFails(): void
    {
        $doc = new Document();
        $doc->cpf_cnpj = '00000000000000';

        $this->assertFalse($doc->validateCNPJ());

        $doc->cpf_cnpj = '11222333000180';
        $this->assertFalse($doc->validateCNPJ());
    }
}
