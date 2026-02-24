import { WalletMultiButton } from "@miden-sdk/miden-wallet-adapter";
import AccountCard from "@/components/account-card";

const WalletCard = ({ accountId }: { accountId: string }) => (
  <AccountCard
    accountId={accountId}
    title="Connected Wallet"
    allowMint
    actions={<WalletMultiButton />}
  />
);

export default WalletCard;
