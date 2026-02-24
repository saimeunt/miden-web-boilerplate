import { WalletMultiButton } from "@miden-sdk/miden-wallet-adapter";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CreateWalletCard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Import Wallet</CardTitle>
      <CardDescription>
        You need to import a wallet before interacting with the bank.
      </CardDescription>
    </CardHeader>
    <CardFooter className="flex justify-center">
      <WalletMultiButton />
    </CardFooter>
  </Card>
);

export default CreateWalletCard;
