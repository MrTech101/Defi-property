// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./HomeTransaction.sol";

contract Factory {
    HomeTransaction[] private contracts;

    event HomeTransactionCreated(address indexed contractAddress);

    function create(
        string memory _homeAddress,
        string memory _zip,
        string memory _city,
        uint256 _realtorFee,
        uint256 _price,
        address payable _seller,
        address payable _buyer
    ) external returns (HomeTransaction homeTransaction) {
        homeTransaction = new HomeTransaction(
            _homeAddress,
            _zip,
            _city,
            _realtorFee,
            _price,
            payable(msg.sender),
            _seller,
            _buyer
        );

        contracts.push(homeTransaction);

        emit HomeTransactionCreated(address(homeTransaction));
    }

    function getInstance(uint256 index) external view returns (HomeTransaction) {
        require(index < contracts.length, "Index out of range");
        return contracts[index];
    }

    function getInstances() external view returns (HomeTransaction[] memory) {
        return contracts;
    }

    function getInstanceCount() external view returns (uint256) {
        return contracts.length;
    }
}
