import { useState } from "react";
import { AccountId, AccountStorageMode } from "@miden-sdk/miden-sdk";
import {
  useImportAccount,
  useMidenClient,
  useTransaction,
} from "@miden-sdk/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StorageSlot, StorageMap } from "@miden-sdk/miden-sdk";
import {
  createAccountComponentFromPackage,
  createTransactionRequestFromPackage,
  deployAccount,
  safeBech32ToAccountId,
} from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ButtonGroup } from "@/components/ui/button-group";

const CreateBankCard = () => {
  const [isDeploying, setIsDeploying] = useState(false);
  const [address, setAddress] = useState("");
  const { execute } = useTransaction();
  const { isImporting, importAccount } = useImportAccount();
  const client = useMidenClient();
  const accountId = safeBech32ToAccountId(address);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Bank</CardTitle>
        <CardDescription>
          No bank found, deploy a new bank or import one from Testnet.
        </CardDescription>
      </CardHeader>
      <CardFooter className="flex-col gap-2">
        <ButtonGroup className="w-full">
          <Input
            placeholder="Bank account address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <Button
            variant="outline"
            disabled={isImporting || !accountId}
            onClick={() =>
              importAccount({
                type: "id",
                accountId: AccountId.fromBech32(address),
              })
            }
          >
            Import{isImporting ? "ing…" : ""}
          </Button>
        </ButtonGroup>
        <Button
          disabled={isDeploying}
          className="w-full"
          onClick={async () => {
            setIsDeploying(true);
            const accountComponent = await createAccountComponentFromPackage({
              packageUrl: "/packages/bank_account.masp",
              storageSlots: [
                StorageSlot.emptyValue(
                  "miden::component::miden_bank_account::initialized",
                ),
                StorageSlot.map(
                  "miden::component::miden_bank_account::balances",
                  new StorageMap(),
                ),
              ],
            });
            const bank = await deployAccount({
              client,
              storageMode: AccountStorageMode.network(),
              accountComponents: [accountComponent],
            });
            await execute({
              accountId: bank.id(),
              request: () =>
                createTransactionRequestFromPackage(
                  "/packages/init_tx_script.masp",
                ),
            });
            setIsDeploying(false);
          }}
        >
          Deploy{isDeploying ? "ing…" : ""}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default CreateBankCard;
