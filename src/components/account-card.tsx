import { type ReactNode } from "react";
import { useAccount } from "@miden-sdk/react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MidenAsset from "@/components/miden-asset";
import { formatAddress } from "@/lib/utils";
import { Copy } from "lucide-react";

const AccountCard = ({
  accountId,
  title,
  allowMint = false,
  actions,
}: {
  accountId: string;
  title: string;
  allowMint?: boolean;
  actions: ReactNode;
}) => {
  const { account } = useAccount(accountId);
  return (
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="flex items-center gap-2">
          {formatAddress({ address: account?.bech32id() ?? "" })}
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              navigator.clipboard.writeText(account?.bech32id() ?? "")
            }
          >
            <Copy />
          </Button>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <MidenAsset accountId={accountId} allowMint={allowMint} />
      </CardContent>
      <CardFooter className="flex-col gap-2">{actions}</CardFooter>
    </Card>
  );
};

export default AccountCard;
