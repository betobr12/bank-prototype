<?php

namespace App;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Account extends Model
{
    /**
     * @var string
     */
    protected $table = 'accounts';
    /**
     * @var mixed
     */
    public $timestamps = true;
    /**
     * @var array
     */
    protected $fillable = [
        'user_id',
        'cpf_cnpj',
        'agency',
        'type_id',
        'number_account',
        'digit',
        'created_at',
        'updated_at',
        'deleted_at'
    ];

    /**
     * @return mixed
     */
    public function get()
    {
        return $this->simpleConsult()->get();
    }

    /**
     * @return mixed
     */
    public function getAccount()
    {
        return $this->simpleConsult()->get();
    }

    /**
     * @return mixed
     */
    public function firstAccount()
    {
        return $this->simpleConsult()->first();
    }

    /**
     * Return all active accounts with their consolidated transaction balances.
     *
     * @return mixed
     */
    public function getBalances()
    {
        return DB::table('accounts as acc')
            ->leftJoin('users as usr', 'usr.id', '=', 'acc.user_id')
            ->leftJoin('transactions as tx', function ($join) {
                $join->on('tx.account_id', '=', 'acc.id')
                    ->whereNull('tx.deleted_at');
            })
            ->whereNull('acc.deleted_at')
            ->groupBy('acc.id', 'acc.agency', 'acc.number_account', 'acc.digit', 'acc.cpf_cnpj', 'usr.name')
            ->selectRaw("
                acc.id as account_id,
                acc.agency,
                acc.number_account,
                acc.digit,
                acc.cpf_cnpj,
                usr.name as user_name,
                ROUND(COALESCE(SUM(COALESCE(tx.value, 0)), 0)::numeric, 2) as balance
            ")
            ->orderBy('acc.id')
            ->get();
    }

    /**
     * @return mixed
     */
    public function simpleConsult()
    {
        return DB::table('accounts as accnts')
            ->leftJoin('users as usrs', 'usrs.id', '=', 'accnts.user_id')
            ->leftJoin('types as typs', 'typs.id', '=', 'accnts.type_id')
            ->leftJoin('companies as compns', 'compns.account_id', '=', 'accnts.id')
            ->leftJoin('people as pepl', 'pepl.account_id', '=', 'accnts.id')
            ->selectRaw('
                accnts.id,
                accnts.cpf_cnpj,
                accnts.user_id,
                accnts.agency,
                accnts.number_account,
                accnts.digit,
                usrs.name as user_name,
                typs.description as type_description,
                pepl.name as pepl_name,
                compns.social_reason as social_reason,
                compns.fantasy_name as fantasy_name
            ')
            ->when($this->id, function ($query, $id) {
                return $query->where('accnts.id', '=', $id);
            })
            ->when($this->account_id, function ($query, $account_id) {
                return $query->where('accnts.id', '=', $account_id);
            })
            ->when($this->cpf_cnpj, function ($query, $cpf_cnpj) {
                return $query->where('accnts.cpf_cnpj', '=', $cpf_cnpj);
            })
            ->when($this->agency, function ($query, $agency) {
                return $query->where('accnts.agency', '=', $agency);
            })
            ->when($this->number_account, function ($query, $number_account) {
                return $query->where('accnts.number_account', '=', $number_account);
            })
            ->when($this->digit, function ($query, $digit) {
                return $query->where('accnts.digit', '=', $digit);
            })
            ->when($this->user_id, function ($query, $user_id) {
                return $query->where('accnts.user_id', '=', $user_id);
            })
            ->when($this->onlyActive, function ($query) {
                return $query->whereNull('accnts.deleted_at', );
            });
    }
}
