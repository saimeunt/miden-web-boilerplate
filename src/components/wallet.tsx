import { useEffect } from "react";
import { AccountId } from "@miden-sdk/miden-sdk";
import { useAccounts, useImportAccount } from "@miden-sdk/react";
import { useWallet } from "@miden-sdk/miden-wallet-adapter";
import WalletCard from "@/components/wallet-card";
import ImportWalletCard from "@/components/import-wallet-card";

const Wallet = () => {
  const { address } = useWallet();
  const { wallets, isLoading } = useAccounts();
  const { importAccount } = useImportAccount();
  const accountId = address ? AccountId.fromBech32(address) : null;
  const connectedWallet = wallets.find(
    (wallet) => wallet.id().toString() === accountId?.toString(),
  );
  useEffect(() => {
    if (isLoading || !accountId || connectedWallet) {
      return;
    }
    importAccount({ type: "id", accountId });
  }, [isLoading, accountId, connectedWallet, importAccount]);
  return connectedWallet ? (
    <WalletCard accountId={connectedWallet.id().toString()} />
  ) : (
    <ImportWalletCard />
  );
};

export default Wallet;
