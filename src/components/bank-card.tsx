import { useState } from "react";
import { useAccount } from "@miden-sdk/react";
import { useWallet } from "@miden-sdk/miden-wallet-adapter";
import { Button } from "@/components/ui/button";
import AccountCard from "@/components/account-card";
import BankDialog from "@/components/bank-dialog";

const BankCard = ({ accountId }: { accountId: string }) => {
  const { address } = useWallet();
  const { account } = useAccount(accountId);
  const [isBankDialogOpen, setBankDialogOpen] = useState(false);
  const [bankDialogAction, setBankDialogAction] = useState<
    "deposit" | "withdraw"
  >("deposit");
  return (
    <AccountCard
      accountId={accountId}
      title="Bank"
      actions={
        <>
          <Button
            variant="secondary"
            className="w-full"
            disabled={!address}
            onClick={() => {
              setBankDialogAction("deposit");
              setBankDialogOpen(true);
            }}
          >
            Deposit
          </Button>
          <Button
            variant="destructive"
            className="w-full"
            disabled={!address}
            onClick={() => {
              setBankDialogAction("withdraw");
              setBankDialogOpen(true);
            }}
          >
            Withdraw
          </Button>
          <BankDialog
            isOpen={isBankDialogOpen}
            setIsOpen={setBankDialogOpen}
            action={bankDialogAction}
            bankAddress={account?.bech32id() ?? ""}
          />
        </>
      }
    />
  );
};

export default BankCard;
