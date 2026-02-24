import {
  type WebClient,
  AccountBuilder,
  AccountComponent,
  Package,
  MidenArrays,
  StorageSlot,
  AccountType,
  AccountStorageMode,
  TransactionScript,
  TransactionRequestBuilder,
  NoteScript,
  NoteAssets,
  FungibleAsset,
  AccountId,
  NoteType,
  NoteMetadata,
  NoteTag,
  NoteAttachment,
  NoteExecutionHint,
  Word,
  NoteInputs,
  FeltArray,
  Felt,
  NoteRecipient,
  Note,
  InputNoteState,
} from "@miden-sdk/miden-sdk";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const fromHex = (hex: string) =>
  Uint8Array.from(hex.match(/.{1,2}/g) ?? [], (byte) =>
    Number.parseInt(byte, 16),
  );

export const fromBase64 = (base64: string) =>
  Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

export const getIdentifierPart = (address: string) => {
  const [addressPart = ""] = address.split("_");
  return addressPart;
};

export const getRoutingParametersPart = (address: string) => {
  const [, routingParametersPart = ""] = address.split("_");
  return routingParametersPart;
};

export const formatAddress = ({
  address,
  networkId = "mtst",
  walletFormat = false,
}: {
  address: string;
  networkId?: string;
  walletFormat?: boolean;
}) => {
  const addressPart = getIdentifierPart(address);
  return `${networkId}${addressPart.slice(networkId.length).slice(0, walletFormat ? 2 : 8)}…${addressPart.slice(walletFormat ? -4 : -8)}`;
};

export const safeBech32ToAccountId = (bech32: string) => {
  try {
    return AccountId.fromBech32(bech32);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return null;
  }
};

const fetchPackage = async (packageUrl: string) => {
  const packageResponse = await fetch(packageUrl);
  const packageArrayBuffer = await packageResponse.arrayBuffer();
  return Package.deserialize(new Uint8Array(packageArrayBuffer));
};

export const createAccountComponentFromPackage = async ({
  packageUrl,
  storageSlots = [],
}: {
  packageUrl: string;
  storageSlots?: StorageSlot[];
}) =>
  AccountComponent.fromPackage(
    await fetchPackage(packageUrl),
    new MidenArrays.StorageSlotArray(storageSlots),
  ).withSupportsAllTypes();

export const deployAccount = async ({
  client,
  accountType = AccountType.RegularAccountImmutableCode,
  storageMode = AccountStorageMode.public(),
  accountComponents,
}: {
  client: WebClient;
  accountType?: AccountType;
  storageMode?: AccountStorageMode;
  accountComponents: AccountComponent[];
}) => {
  const initSeed = new Uint8Array(32);
  crypto.getRandomValues(initSeed);
  let accountBuilder = new AccountBuilder(initSeed)
    .accountType(accountType)
    .storageMode(storageMode)
    .withNoAuthComponent();
  for (const accountComponent of accountComponents) {
    accountBuilder = accountBuilder.withComponent(accountComponent);
  }
  const { account } = accountBuilder.build();
  await client.newAccount(account, false);
  return account;
};

export const createNoteFromPackage = async ({
  packageUrl,
  senderAccountId,
  recipientAccountId,
  networkRecipient = false,
  type = NoteType.Public,
  faucetAccountId = "",
  amount = BigInt(0),
  inputs = [],
}: {
  packageUrl: string;
  senderAccountId: string;
  recipientAccountId: string;
  networkRecipient?: boolean;
  type?: NoteType;
  faucetAccountId?: string;
  amount?: bigint;
  inputs?: string[];
}) => {
  const noteScript = NoteScript.fromPackage(await fetchPackage(packageUrl));
  const assets = new NoteAssets(
    faucetAccountId
      ? [new FungibleAsset(AccountId.fromHex(faucetAccountId), amount)]
      : [],
  );
  let metadata = new NoteMetadata(
    AccountId.fromHex(senderAccountId),
    type,
    NoteTag.withAccountTarget(AccountId.fromHex(recipientAccountId)),
  );
  if (networkRecipient) {
    metadata = metadata.withAttachment(
      NoteAttachment.newNetworkAccountTarget(
        AccountId.fromHex(recipientAccountId),
        NoteExecutionHint.none(),
      ),
    );
  }
  const randomBigUints = new BigUint64Array(4);
  crypto.getRandomValues(randomBigUints);
  const serialNum = new Word(randomBigUints);
  const noteInputs = new NoteInputs(
    new FeltArray(inputs.map((input) => new Felt(BigInt(input)))),
  );
  const recipient = new NoteRecipient(serialNum, noteScript, noteInputs);
  return new Note(assets, metadata, recipient);
};

export const createTransactionRequestFromPackage = async (
  packageUrl: string,
) => {
  const transactionScript = TransactionScript.fromPackage(
    await fetchPackage(packageUrl),
  );
  const transactionRequestBuilder =
    new TransactionRequestBuilder().withCustomScript(transactionScript);
  return transactionRequestBuilder.build();
};

export const waitForNote = ({
  client,
  noteId,
}: {
  client: WebClient;
  noteId: string;
}) =>
  new Promise<void>((resolve) => {
    const interval = setInterval(async () => {
      const inputNote = await client.getInputNote(noteId);
      if (inputNote) {
        clearInterval(interval);
        resolve();
      }
    }, 5000);
  });

export const waitForConsumedNote = ({
  client,
  noteId,
}: {
  client: WebClient;
  noteId: string;
}) =>
  new Promise<void>((resolve) => {
    const interval = setInterval(async () => {
      const inputNote = await client.getInputNote(noteId);
      if (inputNote?.state() === InputNoteState.ConsumedExternal) {
        clearInterval(interval);
        resolve();
      }
    }, 5000);
  });
