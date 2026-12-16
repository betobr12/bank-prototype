<?php

namespace App\Modules\Account\Services;

use App\Libraries\Document;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Libraries\GenerateAccount;
use App\Modules\User\Repositories\Contracts\UserRepositoryInterface;
use App\Modules\Person\Repositories\Contracts\PersonRepositoryInterface;
use App\Modules\Account\Repositories\Contracts\AccountRepositoryInterface;
use App\Modules\Company\Repositories\Contracts\CompanyRepositoryInterface;
use App\Modules\Account\Services\Contracts\AccountRegisterServiceInterface;

class AccountRegisterService implements AccountRegisterServiceInterface
{
    /**
     * @var mixed
     */
    private $document;
    /**
     * @var mixed
     */
    private $accountRepository;
    /**
     * @var mixed
     */
    private $generateAccount;
    /**
     * @var mixed
     */
    private $companyRepository;
    /**
     * @var mixed
     */
    private $personRepository;
    /**
     * @var mixed
     */
    private $userRepository;

    /**
     * @param Document $document
     * @param AccountRepositoryInterface $accountRepository
     * @param GenerateAccount $generateAccount
     * @param CompanyRepositoryInterface $companyRepository
     * @param PersonRepositoryInterface $personRepository
     * @param UserRepositoryInterface $userRepository
     */
    public function __construct(
        Document $document,
        AccountRepositoryInterface $accountRepository,
        GenerateAccount $generateAccount,
        CompanyRepositoryInterface $companyRepository,
        PersonRepositoryInterface $personRepository,
        UserRepositoryInterface $userRepository
    ) {
        $this->document = $document;
        $this->accountRepository = $accountRepository;
        $this->generateAccount = $generateAccount;
        $this->companyRepository = $companyRepository;
        $this->personRepository = $personRepository;
        $this->userRepository = $userRepository;
    }

    /**
     * @param $data
     * @return mixed
     */
    public function handler($data): JsonResponse
    {
        return $this->accountRegister($data);
    }

    /**
     * @param $data
     * @return mixed
     */
    public function accountRegister(Request $data): JsonResponse
    {
        $cpfCnpj = preg_replace('/[^0-9]/', '', $data->cpf_cnpj);
        $this->document->cpf_cnpj = $cpfCnpj;

        if (!($autenticateDocument = $this->autenticateDocument($cpfCnpj, $this->document))->success) {
            return response()->json($autenticateDocument);
        }

        $authUser = auth()->user();
        if ($authUser && (int) ($authUser->level_access_id ?? 2) !== 1) {
            $authCpf = preg_replace('/[^0-9]/', '', (string) $authUser->cpf);
            if ($cpfCnpj !== $authCpf) {
                return response()->json([
                    'error' => 'Você só pode criar conta para o seu próprio CPF'
                ], 403);
            }
        }

        $type = strlen($cpfCnpj) == 11 ? 2 : 1;

        if (!empty($userToAccount = $this->userRepository->firstUser((object)
            [
                'cpf' => $cpfCnpj
            ])) == 0) {
            return response()->json(['error' => 'Usuário não foi encontrado']);
        }

        if (count($this->accountRepository->get((object) [
            'cpf_cnpj' => $cpfCnpj
        ])) > 0) {
            return response()->json(['error' => 'CPF/CNPJ Cadastrado para outra conta']);
        }

        $this->generateAccount->cpf_cnpj = $cpfCnpj;
        $this->generateAccount->id = $userToAccount->id;
        $this->generateAccount->date = $userToAccount->created_at;
        $accountData = $this->generateAccount->accountNumber();

        if (!$account = $this->accountRepository->create([
            'user_id' => $userToAccount->id,
            'cpf_cnpj' => $data->cpf_cnpj,
            'agency' => 1,
            'type_id' => $type,
            'number_account' => $accountData->account_number,
            'digit' => $accountData->digit,
            'created_at' => \Carbon\Carbon::now()
        ])) {
            return response()->json(["error" => "Erro ao cadastrar a conta", "data" => []]);
        }
        return $this->createType($account, $data);
    }

    /**
     * @param $cpfCnpj
     * @param $document
     */
    private function autenticateDocument($cpfCnpj, $document): object
    {
        if (!$document->validdateCpfOrCnpj($cpfCnpj)) {
            return (object) ['success' => false, 'error' => 'CPF/CNPJ inválido'];
        }
        return (object) ['success' => true, 'message' => 'Ok'];
    }

    /**
     * @param $type
     */
    private function createType($account, $data): JsonResponse
    {
        if ($account->type_id == 1) {
            return $this->companyCreate($account, $data, $account);
        }

        if ($account->type_id == 2) {
            return $this->peopleCreate($account, $data, $account);
        }
        return response()->json(["error" => "Erro ao cadastrar a conta", "data" => []]);
    }

    /**
     * @param $company
     * @param $data
     */
    private function companyCreate($company, $data, $account): JsonResponse
    {
        if ($this->personRepository->create([
            'account_id' => $account->id,
            'user_id' => $account->user_id,
            'name' => $data->name,
            'created_at' => \Carbon\Carbon::now()
        ])) {
            return response()->json(["success" => true, "message" => "Conta tipo Person criada com sucesso", "data" => $account->get()]);
        }

        return response()->json(["error" => "Erro ao cadastrar a conta", "data" => []]);
    }

    /**
     * @param $people
     * @param $data,
     */
    private function peopleCreate($people, $data, $account): JsonResponse
    {
        if ($this->companyRepository->create([
            'account_id' => $account->id,
            'user_id' => $account->user_id,
            'social_reason' => $data->social_reason,
            'fantasy_name' => $data->fantasy_name,
            'created_at' => \Carbon\Carbon::now()
        ])) {
            return response()->json(["success" => true, "message" => "Conta tipo Company criada com sucesso", "data" => $account->get()]);
        }

        return response()->json(["error" => "Erro ao cadastrar a conta", "data" => []]);
    }
}
