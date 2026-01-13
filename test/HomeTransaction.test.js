const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HomeTransaction", function () {
  let HomeTransaction;
  let contract;
  let realtor, seller, buyer, attacker;

  const price = ethers.parseEther("10"); // 10 ETH
  const realtorFee = ethers.parseEther("1"); // 1 ETH

  beforeEach(async function () {
    [realtor, seller, buyer, attacker] = await ethers.getSigners();

    HomeTransaction = await ethers.getContractFactory("HomeTransaction");

    contract = await HomeTransaction.deploy(
      "123 Test Street",
      "12345",
      "Test City",
      realtorFee,
      price,
      realtor.address,
      seller.address,
      buyer.address
    );

    await contract.waitForDeployment();
  });

  it("prevents unauthorized withdrawal after deadline", async function () {
    await contract.connect(seller).sellerSignContract();

    await contract.connect(buyer).buyerSignContractAndPayDeposit({
      value: ethers.parseEther("1"),
    });

    await contract.connect(realtor).realtorReviewedClosingConditions(true);

    await expect(
      contract.connect(attacker).withdrawAfterDeadline()
    ).to.be.revertedWith("Unauthorized");
  });

  it("finalizes transaction and pays seller and realtor correctly", async function () {
    await contract.connect(seller).sellerSignContract();

    await contract.connect(buyer).buyerSignContractAndPayDeposit({
      value: ethers.parseEther("1"),
    });

    await contract.connect(realtor).realtorReviewedClosingConditions(true);

    const sellerBalanceBefore = await ethers.provider.getBalance(seller);
    const realtorBalanceBefore = await ethers.provider.getBalance(realtor);

    await contract.connect(buyer).buyerFinalizeTransaction({
      value: ethers.parseEther("9"),
    });

    const sellerBalanceAfter = await ethers.provider.getBalance(seller);
    const realtorBalanceAfter = await ethers.provider.getBalance(realtor);

    expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(
      ethers.parseEther("9")
    );

    expect(realtorBalanceAfter - realtorBalanceBefore).to.equal(
      ethers.parseEther("1")
    );
  });

  it("refunds buyer when realtor rejects closing conditions", async function () {
    await contract.connect(seller).sellerSignContract();

    const deposit = ethers.parseEther("1");

    const buyerBalanceBefore = await ethers.provider.getBalance(buyer);

    await contract.connect(buyer).buyerSignContractAndPayDeposit({
      value: deposit,
    });

    await contract.connect(realtor).realtorReviewedClosingConditions(false);

    const buyerBalanceAfter = await ethers.provider.getBalance(buyer);

    expect(buyerBalanceAfter).to.be.gt(buyerBalanceBefore);
  });
});
