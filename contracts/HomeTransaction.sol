// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HomeTransaction {
    // Constants
    uint256 public constant TIME_BETWEEN_DEPOSIT_AND_FINALIZATION = 5 minutes;
    uint256 public constant DEPOSIT_PERCENTAGE = 10;

    enum ContractState {
        WaitingSellerSignature,
        WaitingBuyerSignature,
        WaitingRealtorReview,
        WaitingFinalization,
        Finalized,
        Rejected
    }

    ContractState public contractState;

    // Roles
    address payable public realtor;
    address payable public seller;
    address payable public buyer;

    // Property details
    string public homeAddress;
    string public zip;
    string public city;
    uint256 public realtorFee;
    uint256 public price;

    // Payment tracking
    uint256 public deposit;
    uint256 public finalizeDeadline;

    enum ClosingConditionsReview { Pending, Accepted, Rejected }
    ClosingConditionsReview public closingConditionsReview;

    // Events
    event SellerSigned();
    event BuyerSigned(uint256 deposit);
    event RealtorReviewed(bool accepted);
    event Finalized(uint256 price);
    event Rejected();

    constructor(
        string memory _homeAddress,
        string memory _zip,
        string memory _city,
        uint256 _realtorFee,
        uint256 _price,
        address payable _realtor,
        address payable _seller,
        address payable _buyer
    ) {
        require(_price >= _realtorFee, "Price must be >= realtor fee");

        realtor = _realtor;
        seller = _seller;
        buyer = _buyer;

        homeAddress = _homeAddress;
        zip = _zip;
        city = _city;
        price = _price;
        realtorFee = _realtorFee;

        contractState = ContractState.WaitingSellerSignature;
        closingConditionsReview = ClosingConditionsReview.Pending;
    }

    function sellerSignContract() external {
        require(msg.sender == seller, "Only seller");
        require(contractState == ContractState.WaitingSellerSignature, "Invalid state");

        contractState = ContractState.WaitingBuyerSignature;
        emit SellerSigned();
    }

    function buyerSignContractAndPayDeposit() external payable {
        require(msg.sender == buyer, "Only buyer");
        require(contractState == ContractState.WaitingBuyerSignature, "Invalid state");

        uint256 minDeposit = (price * DEPOSIT_PERCENTAGE) / 100;
        require(msg.value >= minDeposit && msg.value <= price, "Invalid deposit amount");

        deposit = msg.value;
        finalizeDeadline = block.timestamp + TIME_BETWEEN_DEPOSIT_AND_FINALIZATION;
        contractState = ContractState.WaitingRealtorReview;

        emit BuyerSigned(msg.value);
    }

    function realtorReviewedClosingConditions(bool accepted) external {
        require(msg.sender == realtor, "Only realtor");
        require(contractState == ContractState.WaitingRealtorReview, "Invalid state");

        if (accepted) {
            closingConditionsReview = ClosingConditionsReview.Accepted;
            contractState = ContractState.WaitingFinalization;
        } else {
            closingConditionsReview = ClosingConditionsReview.Rejected;
            contractState = ContractState.Rejected;

            _safeTransfer(buyer, deposit);
        }

        emit RealtorReviewed(accepted);
    }

    function buyerFinalizeTransaction() external payable {
        require(msg.sender == buyer, "Only buyer");
        require(contractState == ContractState.WaitingFinalization, "Invalid state");
        require(msg.value + deposit == price, "Incorrect payment");

        contractState = ContractState.Finalized;

        _safeTransfer(seller, price - realtorFee);
        _safeTransfer(realtor, realtorFee);

        emit Finalized(price);
    }

    function withdrawAfterDeadline() external {
        require(contractState == ContractState.WaitingFinalization, "Invalid state");
        require(block.timestamp > finalizeDeadline, "Deadline not reached");
        require(msg.sender == buyer || msg.sender == seller, "Unauthorized");

        contractState = ContractState.Rejected;

        _safeTransfer(buyer, deposit);
        emit Rejected();
    }

    function _safeTransfer(address payable to, uint256 amount) internal {
        if (amount == 0) return;
        (bool success, ) = to.call{value: amount}("");
        require(success, "ETH transfer failed");
    }
}
