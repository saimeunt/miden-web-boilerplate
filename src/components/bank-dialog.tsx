import { useState } from "react";
import {
  AccountId,
  TransactionRequestBuilder,
  MidenArrays,
  OutputNote,
  Word,
  NoteTag,
  NoteType,
} from "@miden-sdk/miden-sdk";
import { parseAssetAmount, useMidenClient } from "@miden-sdk/react";
import {
  useWallet,
  CustomTransaction,
  TransactionType,
} from "@miden-sdk/miden-wallet-adapter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createNoteFromPackage, waitForConsumedNote } from "@/lib/utils";
import {
  MIDEN_FAUCET_ACCOUNT_ID,
  MIDEN_FAUCET_DECIMALS,
} from "@/lib/constants";

const createDepositNote = async ({
  depositorAddress,
  depositedAmount,
  bankAddress,
}: {
  depositorAddress: string;
  depositedAmount: string;
  bankAddress: string;
}) =>
  createNoteFromPackage({
    packageUrl: "/packages/deposit_note.masp",
    senderAccountId: AccountId.fromBech32(depositorAddress).toString(),
    recipientAccountId: AccountId.fromBech32(bankAddress).toString(),
    networkRecipient: true,
    faucetAccountId: MIDEN_FAUCET_ACCOUNT_ID,
    amount: parseAssetAmount(depositedAmount, MIDEN_FAUCET_DECIMALS),
  });

const createWithdrawRequestNote = async ({
  withdrawerAddress,
  withdrawnAmount,
  bankAddress,
  noteType,
}: {
  withdrawerAddress: string;
  withdrawnAmount: string;
  bankAddress: string;
  noteType: "public" | "private";
}) => {
  const faucetId = AccountId.fromHex(MIDEN_FAUCET_ACCOUNT_ID);
  const randomBigUints = new BigUint64Array(4);
  crypto.getRandomValues(randomBigUints);
  const serialNum = new Word(randomBigUints);
  return createNoteFromPackage({
    packageUrl: "/packages/withdraw_request_note.masp",
    senderAccountId: AccountId.fromBech32(withdrawerAddress).toString(),
    recipientAccountId: AccountId.fromBech32(bankAddress).toString(),
    networkRecipient: true,
    /// # Note Inputs (10 Felts)
    /// [0-3]: withdraw asset (amount, 0, faucet_suffix, faucet_prefix)
    /// [4-7]: serial_num (random/unique per note)
    /// [8]: tag (P2ID note tag for routing)
    /// [9]: note_type (1 = Public, 2 = Private)
    inputs: [
      parseAssetAmount(withdrawnAmount, MIDEN_FAUCET_DECIMALS).toString(),
      "0",
      faucetId.suffix().toString(),
      faucetId.prefix().toString(),
      ...serialNum.toFelts().map((felt) => felt.toString()),
      NoteTag.withAccountTarget(AccountId.fromBech32(withdrawerAddress))
        .asU32()
        .toString(),
      noteType === "public"
        ? NoteType.Public.toString()
        : NoteType.Private.toString(),
    ],
  });
};

const BankDialog = ({
  isOpen,
  setIsOpen,
  action,
  bankAddress,
}: {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  action: "deposit" | "withdraw";
  bankAddress: string;
}) => {
  const { address, requestTransaction } = useWallet();
  const client = useMidenClient();
  const [amount, setAmount] = useState("");
  const [noteType, setNoteType] = useState<"public" | "private">("public");
  const [isLoading, setIsLoading] = useState(false);
  const onClose = () => {
    setAmount("");
    setIsOpen(false);
  };
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <form
        id="bank-form"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!address || !requestTransaction) {
            return;
          }
          const formData = new FormData(event.currentTarget);
          console.log(formData.entries());
          setIsLoading(true);
          const note =
            action === "deposit"
              ? await createDepositNote({
                  depositorAddress: address,
                  depositedAmount: amount,
                  bankAddress,
                })
              : await createWithdrawRequestNote({
                  withdrawerAddress: address,
                  withdrawnAmount: amount,
                  bankAddress,
                  noteType,
                });
          const transactionRequest = new TransactionRequestBuilder()
            .withOwnOutputNotes(
              new MidenArrays.OutputNoteArray([OutputNote.full(note)]),
            )
            .build();
          const customTransaction = new CustomTransaction(
            address,
            bankAddress,
            transactionRequest,
          );
          const txId = await requestTransaction({
            type: TransactionType.Custom,
            payload: customTransaction,
          });
          console.log({ txId });
          await waitForConsumedNote({ client, noteId: note.id().toString() });
          setIsLoading(false);
          onClose();
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {action === "deposit" ? "Deposit assets" : "Withdraw assets"}
            </DialogTitle>
            <DialogDescription>
              {action === "deposit"
                ? "Deposit assets in the bank."
                : "Withdraw assets from the bank."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                placeholder="Amount"
                required
                min={1}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Field>
            {action === "withdraw" && (
              <Field>
                <Label htmlFor="note-type">Note Type</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="note-type"
                    onCheckedChange={(checked) =>
                      setNoteType(checked ? "private" : "public")
                    }
                  />
                  <Label htmlFor="note-type" className="capitalize">
                    {noteType}
                  </Label>
                </div>
              </Field>
            )}
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              form="bank-form"
              disabled={isLoading}
              type="submit"
              className="capitalize"
            >
              {action}
              {isLoading ? "ing…" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
};

export default BankDialog;
