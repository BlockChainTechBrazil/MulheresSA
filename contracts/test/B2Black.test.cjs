const { expect } = require("chai");
const { ethers } = require("hardhat");

const DAY = 24 * 60 * 60;

describe("B2Black", function () {
  async function deploy() {
    const [owner, treasury, org, donor1, donor2, other] = await ethers.getSigners();

    const MusaToken = await ethers.getContractFactory("MusaToken");
    const musa = await MusaToken.deploy();

    const B2Black = await ethers.getContractFactory("B2Black");
    const platform = await B2Black.deploy(musa.target, treasury.address);

    await musa.setMinter(platform.target);

    return { musa, platform, owner, treasury, org, donor1, donor2, other };
  }

  async function createProject(platform, signer, overrides = {}) {
    const deadline = (await ethers.provider.getBlock("latest")).timestamp + 30 * DAY;
    const tx = await platform.connect(signer).createProject(
      overrides.name ?? "Bootcamp de Programacao",
      overrides.desc ?? "Capacitacao em tecnologia",
      overrides.cat ?? 1, // EDU
      overrides.target ?? ethers.parseEther("1"),
      overrides.deadline ?? deadline
    );
    await tx.wait();
    return platform.projectCount();
  }

  describe("createProject", function () {
    it("creates a project and emits ProjectCreated", async function () {
      const { platform, org } = await deploy();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + 30 * DAY;

      await expect(
        platform.connect(org).createProject("Projeto X", "Descricao", 0, ethers.parseEther("1"), deadline)
      )
        .to.emit(platform, "ProjectCreated")
        .withArgs(1, org.address, "Projeto X");

      expect(await platform.projectCount()).to.equal(1);
    });

    it("rejects an empty name", async function () {
      const { platform, org } = await deploy();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + DAY;
      await expect(
        platform.connect(org).createProject("", "Descricao", 0, ethers.parseEther("1"), deadline)
      ).to.be.revertedWith("Invalid name");
    });

    it("rejects a name longer than MAX_TEXT_LENGTH", async function () {
      const { platform, org } = await deploy();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + DAY;
      const longName = "a".repeat(201);
      await expect(
        platform.connect(org).createProject(longName, "Descricao", 0, ethers.parseEther("1"), deadline)
      ).to.be.revertedWith("Invalid name");
    });

    it("rejects a zero target", async function () {
      const { platform, org } = await deploy();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + DAY;
      await expect(
        platform.connect(org).createProject("Projeto", "Descricao", 0, 0, deadline)
      ).to.be.revertedWith("Invalid target");
    });

    it("rejects a deadline in the past", async function () {
      const { platform, org } = await deploy();
      const past = (await ethers.provider.getBlock("latest")).timestamp - 1;
      await expect(
        platform.connect(org).createProject("Projeto", "Descricao", 0, ethers.parseEther("1"), past)
      ).to.be.revertedWith("Invalid deadline");
    });

    it("reverts when the platform is paused", async function () {
      const { platform, owner, org } = await deploy();
      await platform.connect(owner).pause();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + DAY;
      await expect(
        platform.connect(org).createProject("Projeto", "Descricao", 0, ethers.parseEther("1"), deadline)
      ).to.be.revertedWithCustomError(platform, "EnforcedPause");
    });
  });

  describe("donate", function () {
    it("splits the fee to treasury and keeps the net amount as raised", async function () {
      const { platform, treasury, org, donor1 } = await deploy();
      const id = await createProject(platform, org);

      const donation = ethers.parseEther("1"); // 10% fee => 0.1 ETH fee, 0.9 ETH net
      const treasuryBefore = await ethers.provider.getBalance(treasury.address);

      await expect(platform.connect(donor1).donate(id, { value: donation }))
        .to.emit(platform, "DonationMade")
        .withArgs(id, donor1.address, donation, ethers.parseEther("0.1"), 1, 1000);

      const project = await platform.getProject(id);
      expect(project.raised).to.equal(ethers.parseEther("0.9"));
      expect(await platform.totalRaised()).to.equal(ethers.parseEther("0.9"));
      expect(await platform.totalFeesCollected()).to.equal(ethers.parseEther("0.1"));

      const treasuryAfter = await ethers.provider.getBalance(treasury.address);
      expect(treasuryAfter - treasuryBefore).to.equal(ethers.parseEther("0.1"));
    });

    it("mints an NFT receipt and MUSA tokens proportional to the gross donation", async function () {
      const { platform, musa, org, donor1 } = await deploy();
      const id = await createProject(platform, org);

      await platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") });

      expect(await platform.ownerOf(1)).to.equal(donor1.address);
      // tokensDivisor default = 0.001 ETH => 0.01 ETH doado = 10 MUSA
      expect(await musa.balanceOf(donor1.address)).to.equal(10);
    });

    it("only counts a donor once towards the donors count, even on repeat donations", async function () {
      const { platform, org, donor1 } = await deploy();
      const id = await createProject(platform, org);

      await platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") });
      await platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") });

      const project = await platform.getProject(id);
      expect(project.donors).to.equal(1);
      expect(await platform.getDonationCount(id)).to.equal(2);
    });

    it("rejects donations below the minimum", async function () {
      const { platform, org, donor1 } = await deploy();
      const id = await createProject(platform, org);
      await expect(
        platform.connect(donor1).donate(id, { value: 1 })
      ).to.be.revertedWith("Below minimum donation");
    });

    it("rejects donations to an invalid project id", async function () {
      const { platform, donor1 } = await deploy();
      await expect(
        platform.connect(donor1).donate(999, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWith("Invalid project");
    });

    it("rejects donations to a deactivated project", async function () {
      const { platform, owner, org, donor1 } = await deploy();
      const id = await createProject(platform, org);
      await platform.connect(owner).setProjectActive(id, false);

      await expect(
        platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWith("Not active");
    });

    it("rejects donations after the deadline", async function () {
      const { platform, org, donor1 } = await deploy();
      const deadline = (await ethers.provider.getBlock("latest")).timestamp + DAY;
      const id = await createProject(platform, org, { deadline });

      await ethers.provider.send("evm_increaseTime", [2 * DAY]);
      await ethers.provider.send("evm_mine", []);

      await expect(
        platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWith("Expired");
    });

    it("reverts when the platform is paused", async function () {
      const { platform, owner, org, donor1 } = await deploy();
      const id = await createProject(platform, org);
      await platform.connect(owner).pause();

      await expect(
        platform.connect(donor1).donate(id, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWithCustomError(platform, "EnforcedPause");
    });
  });

  describe("withdraw", function () {
    it("lets only the project owner withdraw, up to the net raised amount", async function () {
      const { platform, org, donor1, other } = await deploy();
      const id = await createProject(platform, org);
      await platform.connect(donor1).donate(id, { value: ethers.parseEther("1") });

      await expect(platform.connect(other).withdraw(id, ethers.parseEther("0.1"))).to.be.revertedWith(
        "Not owner"
      );

      await expect(
        platform.connect(org).withdraw(id, ethers.parseEther("100"))
      ).to.be.revertedWith("Invalid amount");

      await expect(platform.connect(org).withdraw(id, ethers.parseEther("0.9")))
        .to.emit(platform, "Withdrawn")
        .withArgs(id, org.address, ethers.parseEther("0.9"));

      const project = await platform.getProject(id);
      expect(project.raised).to.equal(0);
    });
  });

  describe("vote", function () {
    it("requires the minimum MUSA balance and blocks double voting", async function () {
      const { platform, org, donor1, donor2 } = await deploy();
      const id = await createProject(platform, org);

      // donor1 doa pouco (menos que o suficiente para 50 MUSA)
      await platform.connect(donor1).donate(id, { value: ethers.parseEther("0.001") }); // 1 MUSA
      await expect(platform.connect(donor1).vote(id)).to.be.revertedWith("Not enough MUSA to vote");

      // donor2 doa o suficiente para 50+ MUSA
      await platform.connect(donor2).donate(id, { value: ethers.parseEther("0.05") }); // 50 MUSA
      await expect(platform.connect(donor2).vote(id)).to.emit(platform, "Voted").withArgs(id, donor2.address);

      expect(await platform.votes(id)).to.equal(1);
      await expect(platform.connect(donor2).vote(id)).to.be.revertedWith("Already voted");
    });
  });

  describe("admin controls", function () {
    it("restricts fee, treasury, project-status and pause functions to the owner", async function () {
      const { platform, org } = await deploy();
      const id = await createProject(platform, org);

      await expect(platform.connect(org).setFeeBps(500)).to.be.revertedWithCustomError(
        platform,
        "OwnableUnauthorizedAccount"
      );
      await expect(platform.connect(org).setProjectActive(id, false)).to.be.revertedWithCustomError(
        platform,
        "OwnableUnauthorizedAccount"
      );
      await expect(platform.connect(org).pause()).to.be.revertedWithCustomError(
        platform,
        "OwnableUnauthorizedAccount"
      );
    });

    it("caps the fee at MAX_FEE_BPS", async function () {
      const { platform, owner } = await deploy();
      await expect(platform.connect(owner).setFeeBps(2001)).to.be.revertedWith("Fee too high");
      await platform.connect(owner).setFeeBps(2000);
      expect(await platform.feeBps()).to.equal(2000);
    });
  });
});
