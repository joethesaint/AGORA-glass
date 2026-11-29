import asyncio
import logging
import os
import uuid
import time
from web3 import AsyncWeb3, AsyncHTTPProvider, Web3

# ERC-8183 Agentic Commerce Contract Address on Arc Testnet
COMMERCE_CONTRACT_ADDR = "0x0747EEf0706327138c69792bF28Cd525089e4583"
USDC_CONTRACT_ADDR = "0x3600000000000000000000000000000000000000"

# Minimal ABI for ERC-8183 Job Lifecycle
COMMERCE_ABI = [
    {
        "name": "createJob",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "provider", "type": "address"},
            {"name": "evaluator", "type": "address"},
            {"name": "expiredAt", "type": "uint256"},
            {"name": "description", "type": "string"},
            {"name": "hook", "type": "address"},
        ],
        "outputs": [{"name": "jobId", "type": "uint256"}],
    },
    {
        "name": "setBudget",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "jobId", "type": "uint256"},
            {"name": "amount", "type": "uint256"},
            {"name": "optParams", "type": "bytes"},
        ],
        "outputs": [],
    },
    {
        "name": "fund",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "jobId", "type": "uint256"},
            {"name": "optParams", "type": "bytes"},
        ],
        "outputs": [],
    },
    {
        "name": "submit",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "jobId", "type": "uint256"},
            {"name": "deliverable", "type": "bytes32"},
            {"name": "optParams", "type": "bytes"},
        ],
        "outputs": [],
    },
    {
        "name": "complete",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "jobId", "type": "uint256"},
            {"name": "reason", "type": "bytes32"},
            {"name": "optParams", "type": "bytes"},
        ],
        "outputs": [],
    },
    {
        "name": "JobCreated",
        "type": "event",
        "anonymous": False,
        "inputs": [
            {"indexed": True, "name": "jobId", "type": "uint256"},
            {"indexed": True, "name": "client", "type": "address"},
            {"indexed": True, "name": "provider", "type": "address"},
            {"indexed": False, "name": "evaluator", "type": "address"},
            {"indexed": False, "name": "expiredAt", "type": "uint256"},
            {"indexed": False, "name": "hook", "type": "address"},
        ],
    },
]

USDC_ABI = [
    {
        "name": "approve",
        "type": "function",
        "stateMutability": "nonpayable",
        "inputs": [
            {"name": "spender", "type": "address"},
            {"name": "amount", "type": "uint256"},
        ],
        "outputs": [{"name": "", "type": "bool"}],
    }
]

class JobService:
    """Handles the ERC-8183 Job Settlement lifecycle for liquidation rescues."""

    def __init__(self):
        self.logger = logging.getLogger("JobService")
        # Ensure fresh RPC URL
        self.rpc_url = os.getenv("RPC", "https://rpc.testnet.arc-node.thecanteenapp.com/v1/swrm_31343e72a70bce6016fafe6a36cfbe7b3e4ef855352f4200e60d79bbb5a29132")
        self.private_key = os.getenv("AGENT_PRIVATE_KEY")
        
        self.w3 = AsyncWeb3(AsyncHTTPProvider(self.rpc_url))
        self.account = None
        self.commerce_contract = None
        self.usdc_contract = None
        self._nonce = None

    async def _ensure_initialized(self):
        if not self.account and self.private_key:
            self.account = self.w3.eth.account.from_key(self.private_key)
            self.commerce_contract = self.w3.eth.contract(
                address=self.w3.to_checksum_address(COMMERCE_CONTRACT_ADDR),
                abi=COMMERCE_ABI
            )
            self.usdc_contract = self.w3.eth.contract(
                address=self.w3.to_checksum_address(USDC_CONTRACT_ADDR),
                abi=USDC_ABI
            )
            self._nonce = await self.w3.eth.get_transaction_count(self.account.address)

    async def _send_tx(self, func, label: str):
        """Helper to build, sign and send a transaction."""
        gas_price = await self.w3.eth.gas_price
        tx = await func.build_transaction({
            "chainId": 5042002,
            "gas": 400000,
            "gasPrice": gas_price,
            "nonce": self._nonce,
        })
        signed_tx = self.w3.eth.account.sign_transaction(tx, self.private_key)
        tx_hash = await self.w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        self._nonce += 1
        self.logger.info(f"Sent {label} transaction. Hash: {tx_hash.hex()}")
        return await self.w3.eth.wait_for_transaction_receipt(tx_hash)

    async def create_and_settle_rescue_job(self, amount_usdc: float, reason_hash: str) -> str:
        """
        Orchestrates a full ERC-8183 Job lifecycle for a rescue operation.
        The sentinel acts as client, provider, and evaluator for the demo to show the full flow.
        """
        if os.getenv("LIVE_MODE", "false").lower() != "true":
            self.logger.info(f"MOCK JOB SETTLEMENT: Creating ERC-8183 Job for {amount_usdc} USDC")
            await asyncio.sleep(0.3)
            return "job_sim_8183_success"

        try:
            await self._ensure_initialized()
            self.logger.info("Initializing ERC-8183 Job Settlement for rescue...")

            # 1. Create Job
            expired_at = int(time.time()) + 3600
            receipt = await self._send_tx(
                self.commerce_contract.functions.createJob(
                    self.account.address, # Provider
                    self.account.address, # Evaluator
                    expired_at,
                    f"Rescue Rescue Operation {reason_hash[:10]}",
                    "0x0000000000000000000000000000000000000000"
                ),
                "createJob"
            )
            
            logs = self.commerce_contract.events.JobCreated().process_receipt(receipt)
            if not logs:
                raise Exception("Failed to extract Job ID")
            job_id = logs[0]['args']['jobId']
            self.logger.info(f"Job Created. ID: {job_id}")

            # 2. Set Budget
            amount_atomic = int(amount_usdc * 1_000_000)
            await self._send_tx(
                self.commerce_contract.functions.setBudget(job_id, amount_atomic, b""),
                "setBudget"
            )

            # 3. Approve USDC
            await self._send_tx(
                self.usdc_contract.functions.approve(COMMERCE_CONTRACT_ADDR, amount_atomic),
                "approve"
            )

            # 4. Fund
            await self._send_tx(
                self.commerce_contract.functions.fund(job_id, b""),
                "fund"
            )

            # 5. Submit (Deliverable is the reason_hash)
            deliverable = bytes.fromhex(reason_hash[2:]) if reason_hash.startswith("0x") else bytes.fromhex(reason_hash)
            await self._send_tx(
                self.commerce_contract.functions.submit(job_id, deliverable, b""),
                "submit"
            )

            # 6. Complete
            complete_reason = Web3.keccak(text="rescue-delivered")
            await self._send_tx(
                self.commerce_contract.functions.complete(job_id, complete_reason, b""),
                "complete"
            )

            self.logger.info(f"ERC-8183 Job {job_id} fully settled on-chain.")
            return f"job_{job_id}_settled"

        except Exception as e:
            self.logger.error(f"Job Settlement failed: {e}")
            # Refresh nonce in case of failure to avoid stuck transactions
            if self.account:
                self._nonce = await self.w3.eth.get_transaction_count(self.account.address)
            return "job_failed"
