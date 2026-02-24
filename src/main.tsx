import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MidenProvider } from "@miden-sdk/react";
import {
  WalletProvider,
  WalletModalProvider,
  MidenWalletAdapter,
} from "@miden-sdk/miden-wallet-adapter";
import "@miden-sdk/miden-wallet-adapter/styles.css";

import "@/index.css";
import App from "@/App.tsx";

const wallets = [new MidenWalletAdapter({ appName: "Miden Bank" })];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WalletProvider wallets={wallets} autoConnect>
      <WalletModalProvider>
        <MidenProvider
          config={{
            rpcUrl: "testnet",
            prover: "testnet",
          }}
        >
          <App />
        </MidenProvider>
      </WalletModalProvider>
    </WalletProvider>
  </StrictMode>,
);
