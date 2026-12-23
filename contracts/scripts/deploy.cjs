const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const { ethers, network } = hre;
  const [deployer] = await ethers.getSigners();

  const treasuryAddress = process.env.TREASURY_ADDRESS || deployer.address;

  console.log("Rede:", network.name);
  console.log("Deployer:", deployer.address);
  console.log("Treasury:", treasuryAddress);

  const MusaToken = await ethers.getContractFactory("MusaToken");
  const musa = await MusaToken.deploy();
  await musa.waitForDeployment();
  console.log("MusaToken deployado em:", musa.target);

  const B2Black = await ethers.getContractFactory("B2Black");
  const platform = await B2Black.deploy(musa.target, treasuryAddress);
  await platform.waitForDeployment();
  console.log("B2Black deployado em:", platform.target);

  const setMinterTx = await musa.setMinter(platform.target);
  await setMinterTx.wait();
  console.log("MusaToken.minter configurado para o endereco do B2Black");

  const chainId = (await ethers.provider.getNetwork()).chainId;

  console.log("\n--- Copie estes valores para o seu .env ---");
  console.log(`VITE_B2BLACK_ADDRESS=${platform.target}`);
  console.log(`VITE_MUSA_TOKEN_ADDRESS=${musa.target}`);
  console.log(`VITE_CHAIN_ID=${chainId}`);

  const outDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${network.name}.json`);
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        network: network.name,
        chainId: chainId.toString(),
        deployer: deployer.address,
        treasury: treasuryAddress,
        musaToken: musa.target,
        b2black: platform.target,
        deployedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  console.log(`\nResumo salvo em ${outFile}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
