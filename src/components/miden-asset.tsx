import { useState } from "react";
import { Plus } from "lucide-react";
import {
  useWallet,
  ConsumeTransaction,
  MidenWalletAdapter,
} from "@miden-sdk/miden-wallet-adapter";
import {
  formatAssetAmount,
  parseAssetAmount,
  useMidenClient,
  useAccount,
} from "@miden-sdk/react";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import {
  MIDEN_FAUCET_ADDRESS,
  MIDEN_FAUCET_SYMBOL,
  MIDEN_FAUCET_DECIMALS,
  MIDEN_FAUCET_API_URL,
} from "@/lib/constants";
import {
  formatAddress,
  getIdentifierPart,
  waitForConsumedNote,
  waitForNote,
} from "@/lib/utils";
import { getPowChallenge, findValidNonce, getTokens } from "@/lib/miden-faucet";

const MidenAsset = ({
  accountId,
  allowMint = false,
}: {
  accountId: string;
  allowMint?: boolean;
}) => {
  const { account, assets } = useAccount(accountId);
  const { wallet } = useWallet();
  const [isLoading, setLoading] = useState(false);
  const client = useMidenClient();
  const asset = assets.find((asset) => asset.symbol === MIDEN_FAUCET_SYMBOL);
  const amount = asset?.amount ?? 0n;
  const address = account?.bech32id() ?? "";
  return (
    <Item variant="outline">
      <ItemMedia>
        <Avatar className="size-10">
          <AvatarImage src="/miden.png" />
          <AvatarFallback>{MIDEN_FAUCET_SYMBOL}</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="flex justify-between w-full">
          <span>{MIDEN_FAUCET_SYMBOL}</span>
          <span>${formatAssetAmount(amount, MIDEN_FAUCET_DECIMALS)}</span>
        </ItemTitle>
        <ItemDescription className="flex justify-between w-full">
          <span>
            {formatAddress({
              address: MIDEN_FAUCET_ADDRESS,
              walletFormat: true,
            })}
          </span>
          <span>{formatAssetAmount(amount, MIDEN_FAUCET_DECIMALS)}</span>
        </ItemDescription>
      </ItemContent>
      {allowMint && (
        <ItemActions>
          <Button
            size="icon-sm"
            variant="outline"
            className="rounded-full"
            disabled={isLoading}
            onClick={async () => {
              if (!wallet) {
                return;
              }
              setLoading(true);
              const amount = parseAssetAmount(
                "100",
                MIDEN_FAUCET_DECIMALS,
              ).toString();
              const { challenge, target } = await getPowChallenge({
                backendUrl: MIDEN_FAUCET_API_URL,
                recipient: address,
                amount,
              });
              const nonce = await findValidNonce({ challenge, target });
              const { noteId } = await getTokens({
                backendUrl: MIDEN_FAUCET_API_URL,
                challenge,
                nonce,
                recipient: address,
                amount,
                isPrivateNote: false,
              });
              await waitForNote({ client, noteId });
              const transaction = new ConsumeTransaction(
                getIdentifierPart(address),
                noteId,
                "public",
                Number(amount),
              );
              const adapter = wallet.adapter as MidenWalletAdapter;
              await adapter.requestConsume(transaction);
              await waitForConsumedNote({ client, noteId });
              setLoading(false);
            }}
          >
            {isLoading ? <Spinner /> : <Plus />}
          </Button>
        </ItemActions>
      )}
    </Item>
  );
};

export default MidenAsset;
