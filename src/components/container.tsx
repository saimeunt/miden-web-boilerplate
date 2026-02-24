import { useMiden } from "@miden-sdk/react";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";
import Wallet from "@/components/wallet";
import Bank from "@/components/bank";

const ErrorAlert = ({ error }: { error: Error }) => (
  <Alert variant="destructive" className="max-w-md">
    <AlertCircleIcon />
    <AlertTitle>Error</AlertTitle>
    <AlertDescription>{error.message}</AlertDescription>
  </Alert>
);

const Container = () => {
  const { isReady, error } = useMiden();
  return (
    <div className="p-8">
      {error && (
        <div className="w-full flex justify-center">
          <ErrorAlert error={error} />
        </div>
      )}
      {isReady ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Wallet />
          <Bank />
        </div>
      ) : (
        <div className="w-full py-32 flex justify-center items-center">
          <Spinner className="size-8" />
        </div>
      )}
    </div>
  );
};

export default Container;
