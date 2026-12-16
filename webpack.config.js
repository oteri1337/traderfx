// Builds the React client into public_html/assets.
//   npm run build          production build
//   npm run start:client   development build in watch mode (NODE_ENV=development in .env)
require("./src/env");
const path = require("path");
const webpack = require("webpack");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

const mode = process.env.NODE_ENV === "development" ? "development" : "production";

function rp(apath) {
  return path.resolve(__dirname, apath);
}

module.exports = {
  mode,
  devtool: mode === "development" ? "eval-cheap-module-source-map" : false,
  entry: {
    reactapp: "./src/client/index.js",
    "reactapp-modules": "./src/client/assets/modules.js",
  },
  output: {
    path: rp("public_html"),
    publicPath: "/",
    filename: "assets/javascript/[name].js",
    assetModuleFilename: "assets/images/[name][ext]",
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
      {
        test: /\.(gif|png|jpe?g|svg)$/i,
        type: "asset/resource",
        generator: { filename: "assets/images/[name][ext]" },
      },
      {
        test: /\.(ttf|eot|woff|woff2)$/,
        type: "asset/resource",
        generator: { filename: "assets/fonts/[name][ext]" },
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: [
              ["@babel/preset-env", { targets: "defaults" }],
              ["@babel/preset-react", { runtime: "classic" }],
            ],
          },
        },
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: "assets/css/[name].css",
    }),
    new webpack.DefinePlugin({
      PWA_NAME: JSON.stringify(process.env.PWA_NAME || "TraderFX"),
      ENVIRONMENT: JSON.stringify(mode),
      MAIL_NAME: JSON.stringify(process.env.CONTACT_EMAIL || process.env.MAIL_USERNAME || ""),
      WHATSAPP_NUMBER: JSON.stringify(process.env.WHATSAPP_NUMBER || ""),
      PUBLIC_KEY: JSON.stringify(process.env.FLUTTERWAVE_PUBLIC_KEY || ""),
      ETHERSCAN_API_KEY: JSON.stringify(process.env.ETHERSCAN_API_KEY || ""),
    }),
  ],
  resolve: {
    alias: {
      assets: rp("src/client/assets/"),
      hooks$: rp("src/client/hooks.js"),
      functions: rp("src/client/providers/functions/"),
      providers: rp("src/client/providers/"),
      components: rp("src/client/pages/components/"),
    },
  },
  performance: { hints: false },
};
