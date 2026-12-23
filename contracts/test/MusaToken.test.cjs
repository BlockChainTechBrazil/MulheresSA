const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MusaToken", function () {
  async function deploy() {
    const [owner, minter, other] = await ethers.getSigners();
    const MusaToken = await ethers.getContractFactory("MusaToken");
    const musa = await MusaToken.deploy();
    return { musa, owner, minter, other };
  }

  it("has the expected name, symbol and zero decimals", async function () {
    const { musa } = await deploy();
    expect(await musa.name()).to.equal("MUSA Fan Token");
    expect(await musa.symbol()).to.equal("MUSA");
    expect(await musa.decimals()).to.equal(0);
  });

  it("only the owner can set the minter", async function () {
    const { musa, minter, other } = await deploy();
    await expect(musa.connect(other).setMinter(minter.address)).to.be.revertedWithCustomError(
      musa,
      "OwnableUnauthorizedAccount"
    );

    await expect(musa.setMinter(minter.address))
      .to.emit(musa, "MinterUpdated")
      .withArgs(ethers.ZeroAddress, minter.address);
    expect(await musa.minter()).to.equal(minter.address);
  });

  it("rejects setting the zero address as minter", async function () {
    const { musa } = await deploy();
    await expect(musa.setMinter(ethers.ZeroAddress)).to.be.revertedWith("Invalid minter");
  });

  it("only the minter can mint tokens", async function () {
    const { musa, minter, other } = await deploy();
    await musa.setMinter(minter.address);

    await expect(musa.connect(other).mint(other.address, 10)).to.be.revertedWith("Not minter");

    await musa.connect(minter).mint(other.address, 10);
    expect(await musa.balanceOf(other.address)).to.equal(10);
  });
});
