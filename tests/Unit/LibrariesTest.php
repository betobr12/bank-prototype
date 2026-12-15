<?php

namespace Tests\Unit;

use App\Libraries\GenerateAccount;
use App\Libraries\GenerateCard;
use App\Libraries\Phone;
use PHPUnit\Framework\TestCase;

class LibrariesTest extends TestCase
{
    public function testValidMobilePhonePasses(): void
    {
        $phone = new Phone();
        $phone->phone = '(11) 95522-0099';

        $this->assertTrue($phone->phone());
    }

    public function testInvalidPhoneFails(): void
    {
        $phone = new Phone();
        $phone->phone = '11955220099123';

        $this->assertFalse($phone->phone());
    }

    public function testGenerateAccountReturnsAccountNumberAndDigit(): void
    {
        $generator = new GenerateAccount();
        $generator->cpf_cnpj = '80715999052';
        $generator->id = 7;
        $generator->date = '2026-12-15 10:00:00';

        $result = $generator->accountNumber();

        $this->assertIsObject($result);
        $this->assertSame('80715026121', $result->account_number);
        $this->assertSame(7, $result->digit);
    }

    public function testGenerateCardReturnsCardNumber(): void
    {
        $generator = new GenerateCard();
        $generator->account_id = 1;
        $generator->user_id = 2;
        $generator->date = '2026-12-15 10:00:00';

        $result = $generator->cardNumber();

        $this->assertIsObject($result);
        $this->assertNotEmpty($result->card_number);
        $this->assertStringEndsWith('12', (string) $result->card_number);
    }
}
