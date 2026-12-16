require("../../env");
const bip39 = require("bip39");
const {
  Contract,
  HDNodeWallet,
  Interface,
  JsonRpcProvider,
  Wallet,
  isAddress,
  parseEther,
  parseUnits,
} = require("ethers");
const { etherscanUrl } = require("./etherscan");

// Ethereum mainnet. Everything below (USDT contract, balance checker) is mainnet-only.
const CHAIN_ID = 1;
const USDT_CONTRACT = "0xdac17f958d2ee523a2206206994597c13d831ec7";
const BALANCE_CHECKER_CONTRACT = "0xb1f8e55c7f64d203c1400b9d8555d050f94adf39";

const usdtInterface = new Interface([
  "function transfer(address _to, uint256 _value)",
]);

const balanceCheckerAbi = [
  "function tokenBalance(address user, address token) view returns (uint256)",
  "function balances(address[] users, address[] tokens) view returns (uint256[])",
];

// The provider is created on first use so the app can boot without an RPC URL
// (only sending ETH/USDT and reading USDT balances need one).
let provider;
function getProvider() {
  if (!provider) {
    const url = process.env.ETHEREUM_RPC_URL;
    if (!url) {
      throw new Error("ETHEREUM_RPC_URL is not set");
    }
    provider = new JsonRpcProvider(url, CHAIN_ID, { staticNetwork: true });
  }
  return provider;
}

const EthereumController = {};

EthereumController.create = function (xpubkey, path) {
  return HDNodeWallet.fromExtendedKey(xpubkey)
    .deriveChild(parseInt(path))
    .address.toLowerCase();
};

EthereumController.validate = function (address) {
  return isAddress(address);
};

EthereumController.createPaymentAddress = function (path, xpub) {
  return HDNodeWallet.fromExtendedKey(xpub || process.env.ETHEREUM_XPUB)
    .deriveChild(0)
    .deriveChild(parseInt(path))
    .address.toLowerCase();
};

EthereumController.createPayment = async function (path) {
  const address = EthereumController.createPaymentAddress(path);

  console.log("deriving with ", path, " ", address);

  const url = etherscanUrl(
    `module=account&action=balance&address=${address}&tag=latest`
  );
  let response = await fetch(url);
  response = await response.json();

  console.log(response);
  console.log(" ");

  if (parseInt(response.result) > 0) {
    return EthereumController.createPayment(path + 1);
  }

  return { address, path };
};

EthereumController.createUsdtPayment = async function (path) {
  const address = EthereumController.createPaymentAddress(path);

  console.log("deriving with ", path, " ", address);

  const url = etherscanUrl(
    `module=account&action=tokenbalance&contractaddress=${USDT_CONTRACT}&address=${address}&tag=latest`
  );
  let response = await fetch(url);
  response = await response.json();

  console.log(response);
  console.log(" ");

  if (parseInt(response.result) > 0) {
    return EthereumController.createPayment(path + 1);
  }

  return { address, path };
};

// callback(error, txHash), same contract as web3's sendSignedTransaction callback
EthereumController.broadcast = async function (raw, callback) {
  console.log(" ");
  console.log("broadcasting transaction", raw);
  console.log(" ");

  try {
    const tx = await getProvider().broadcastTransaction(raw);
    callback(null, tx.hash);
  } catch (error) {
    callback(error);
  }
};

// Returns the 0x-prefixed hex private key for m/44'/60'/0'/0/<path>
EthereumController.getPrivateKey = function (phrase, path) {
  const seed = bip39.mnemonicToSeedSync(phrase);
  return HDNodeWallet.fromSeed(seed)
    .derivePath("m/44'/60'/0'/0")
    .deriveChild(parseInt(path)).privateKey;
};

// Signs a legacy (type 0, EIP-155) transaction, as ethereumjs-tx did before.
EthereumController.signLegacyTransaction = async function (txObject, pKey) {
  return new Wallet(pKey).signTransaction({
    type: 0,
    chainId: CHAIN_ID,
    ...txObject,
  });
};

EthereumController.createTransaction = async function (from, to, amount, pKey) {
  const nonce = await getProvider().getTransactionCount(from);

  return EthereumController.signLegacyTransaction(
    {
      to,
      nonce,
      value: parseEther(String(amount)),
      gasLimit: 21000n,
      gasPrice: parseUnits("60", "gwei"),
    },
    pKey
  );
};

EthereumController.createUsdtTx = async function (from, to, amount, pKey) {
  // USDT has 6 decimals
  const units = BigInt(Math.round(parseFloat(amount) * 1e6));

  const nonce = await getProvider().getTransactionCount(from);

  return EthereumController.signLegacyTransaction(
    {
      nonce,
      to: USDT_CONTRACT,
      data: usdtInterface.encodeFunctionData("transfer", [to, units]),
      value: 0n,
      gasLimit: 70000n,
      gasPrice: parseUnits("90", "gwei"),
    },
    pKey
  );
};

EthereumController.checkUsdtBalance = async function (addresses) {
  // Reject anything that isn't a hex address so it is never looked up as an ENS name
  if (!addresses.every((address) => isAddress(address))) {
    throw new Error("invalid address");
  }

  const contract = new Contract(
    BALANCE_CHECKER_CONTRACT,
    balanceCheckerAbi,
    getProvider()
  );

  const balances = await contract.balances(addresses, [USDT_CONTRACT]);

  let balance_map = {};

  let total = 0;

  for (let i = 0; i < addresses.length; i++) {
    balance_map[addresses[i]] = Number(balances[i]) / 1e6;
    total += Number(balances[i]) / 1e6;
  }

  return { balance_map, total };
};

for (let key in EthereumController) {
  if (typeof EthereumController[key] == "function" && key != "model") {
    EthereumController[key] = EthereumController[key].bind(EthereumController);
  }
}

module.exports = EthereumController;
