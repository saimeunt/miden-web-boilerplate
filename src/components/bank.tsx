import { useAccounts } from "@miden-sdk/react";
import CreateBankCard from "@/components/create-bank-card";
import BankCard from "@/components/bank-card";
import { WALLET_CODE_COMMITMENT } from "@/lib/constants";

const Bank = () => {
  const { accounts } = useAccounts();
  const bank = accounts.find(
    (account) =>
      account.codeCommitment().toHex() !== WALLET_CODE_COMMITMENT &&
      account.nonce().asInt() > 0n,
  );
  return bank ? (
    <BankCard accountId={bank.id().toString()} />
  ) : (
    <CreateBankCard />
  );
};

export default Bank;
