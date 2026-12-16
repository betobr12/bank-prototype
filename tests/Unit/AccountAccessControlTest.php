<?php

namespace Tests\Unit;

use App\Libraries\Document;
use App\Libraries\GenerateAccount;
use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Account\Services\AccountListService;
use App\Modules\Account\Services\AccountRegisterService;
use App\Modules\Card\Repositories\Contracts\CardRepositoryInterface;
use App\Modules\CardTransaction\Repositories\Contracts\CardTransactionRepositoryInterface;
use App\Modules\Company\Repositories\Contracts\CompanyRepositoryInterface;
use App\Modules\Person\Repositories\Contracts\PersonRepositoryInterface;
use App\Modules\Transaction\Repositories\Contracts\TransactionRepositoryInterface;
use App\Modules\User\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Mockery;
use Tests\TestCase;

class AccountAccessControlTest extends TestCase
{
    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function testRegularUserCannotViewAnotherUsersAccount(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) [
            'id' => 2,
            'level_access_id' => 2,
        ]);

        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $cardRepo = Mockery::mock(CardRepositoryInterface::class);
        $txRepo = Mockery::mock(TransactionRepositoryInterface::class);
        $cardTxRepo = Mockery::mock(CardTransactionRepositoryInterface::class);
        $accRepo->shouldReceive('get')->once()->andReturn([]);

        $service = new AccountListService($accRepo, $cardRepo, $txRepo, $cardTxRepo);
        $response = $service->handler(99);

        $this->assertSame(403, $response->getStatusCode());
        $this->assertSame(
            'ID informado não pertence a sua conta',
            $response->getData(true)['error']
        );
    }

    public function testRegularUserCannotCreateAccountForAnotherCpf(): void
    {
        Auth::shouldReceive('user')->once()->andReturn((object) [
            'id' => 2,
            'cpf' => '64183213088',
            'level_access_id' => 2,
        ]);

        $doc = new Document();
        $accRepo = Mockery::mock(AccountRepositoryInterface::class);
        $genAcc = new GenerateAccount();
        $compRepo = Mockery::mock(CompanyRepositoryInterface::class);
        $personRepo = Mockery::mock(PersonRepositoryInterface::class);
        $userRepo = Mockery::mock(UserRepositoryInterface::class);

        $service = new AccountRegisterService(
            $doc,
            $accRepo,
            $genAcc,
            $compRepo,
            $personRepo,
            $userRepo
        );

        $request = Request::create('/api/account', 'POST', [
            'cpf_cnpj' => '80715999052',
            'name' => 'Outro Usuario',
        ]);

        $response = $service->handler($request);

        $this->assertSame(403, $response->getStatusCode());
        $this->assertSame(
            'Você só pode criar conta para o seu próprio CPF',
            $response->getData(true)['error']
        );
    }
}
