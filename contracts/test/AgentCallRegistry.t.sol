// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "../src/AgentCallRegistry.sol";

contract MockUSDC {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external { balanceOf[to] += amount; }
    function approve(address spender, uint256 amount) external returns (bool) { allowance[msg.sender][spender] = amount; return true; }
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "balance");
        require(allowance[from][msg.sender] >= amount, "allowance");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract Actor {
    function approve(MockUSDC usdc, address spender, uint256 amount) external { usdc.approve(spender, amount); }
    function unlock(AgentCallRegistry registry, uint256 callId) external { registry.unlockAnalysis(callId); }
}

contract AgentCallRegistryTest {
    function testRegisterAndUnlock() external {
        MockUSDC usdc = new MockUSDC();
        AgentCallRegistry registry = new AgentCallRegistry(address(usdc));
        Actor buyer = new Actor();
        uint256 callId = registry.registerCall(bytes32("call"), bytes32("evidence"), 50_000, uint64(block.timestamp + 1 days));
        usdc.mint(address(buyer), 100_000);
        buyer.approve(usdc, address(registry), 50_000);
        buyer.unlock(registry, callId);
        require(registry.unlocked(callId, address(buyer)), "not unlocked");
        require(usdc.balanceOf(address(this)) == 50_000, "publisher not paid");
    }
}
