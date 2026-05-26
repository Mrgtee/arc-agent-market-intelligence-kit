// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract AgentCallRegistry {
    struct RegisteredCall {
        address publisher;
        bytes32 callHash;
        bytes32 evidenceHash;
        uint256 unlockPrice;
        uint64 expiresAt;
        bool active;
    }

    IERC20 public immutable usdc;
    uint256 public nextCallId = 1;
    mapping(uint256 => RegisteredCall) public calls;
    mapping(uint256 => mapping(address => bool)) public unlocked;

    event CallRegistered(uint256 indexed callId, address indexed publisher, bytes32 callHash, bytes32 evidenceHash, uint256 unlockPrice, uint64 expiresAt);
    event AnalysisUnlocked(uint256 indexed callId, address indexed user, uint256 amount);

    error UnknownCall();
    error CallExpired();
    error AlreadyUnlocked();
    error TransferFailed();

    constructor(address usdc_) {
        usdc = IERC20(usdc_);
    }

    function registerCall(bytes32 callHash, bytes32 evidenceHash, uint256 unlockPrice, uint64 expiresAt) external returns (uint256 callId) {
        callId = nextCallId++;
        calls[callId] = RegisteredCall({ publisher: msg.sender, callHash: callHash, evidenceHash: evidenceHash, unlockPrice: unlockPrice, expiresAt: expiresAt, active: true });
        emit CallRegistered(callId, msg.sender, callHash, evidenceHash, unlockPrice, expiresAt);
    }

    function unlockAnalysis(uint256 callId) external {
        RegisteredCall memory registered = calls[callId];
        if (!registered.active) revert UnknownCall();
        if (registered.expiresAt != 0 && block.timestamp > registered.expiresAt) revert CallExpired();
        if (unlocked[callId][msg.sender]) revert AlreadyUnlocked();
        unlocked[callId][msg.sender] = true;
        if (registered.unlockPrice > 0 && !usdc.transferFrom(msg.sender, registered.publisher, registered.unlockPrice)) revert TransferFailed();
        emit AnalysisUnlocked(callId, msg.sender, registered.unlockPrice);
    }
}
