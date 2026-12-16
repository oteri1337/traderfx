require("../../env");

// Etherscan API V2 (the V1 endpoints were retired). Chain 1 = Ethereum mainnet.
function etherscanUrl(query) {
  const key = process.env.ETHERSCAN_API_KEY || "";
  return `https://api.etherscan.io/v2/api?chainid=1&${query}&apikey=${key}`;
}

module.exports = { etherscanUrl };
