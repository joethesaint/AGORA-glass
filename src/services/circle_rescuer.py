import asyncio
import json
import logging
import os
import uuid
import secrets
from typing import Optional, Dict, Any

import httpx

# Using the modern Circle Developer-Controlled Wallets SDK
try:
    from circle.web3 import utils
    from circle.web3 import developer_controlled_wallets
    SDK_AVAILABLE = True
except ImportError:
    SDK_AVAILABLE = False

# Gateway Constants (Testnet)
GATEWAY_API_URL = "https://gateway-api-testnet.circle.com/v1"
GATEWAY_WALLET_ADDRESS = "0x0077777d7EBA4688BDeF3E311b846F25870A19B9"
GATEWAY_MINTER_ADDRESS = "0x0022222ABE238Cc2C7Bb1f21003F0a260052475B"

DOMAIN_IDS = {
    "ETH-SEPOLIA": 0,
    "AVAX-FUJI": 1,
    "ARB-SEPOLIA": 3,
    "SOL-DEVNET": 5,
    "BASE-SEPOLIA": 6,
    "POLY-AMOY": 7,
    "ARC-TESTNET": 26,
}

USDC_ADDRESSES = {
    "ARC-TESTNET": "0x3600000000000000000000000000000000000000",
    "POLY-AMOY": "0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582", # Mock/Test USDC on Amoy
}

class CircleRescuer:
    """Handles high-speed USDC transfers using Circle Gateway and DCW SDK.

    Attributes:
        api_key (str): The Circle API key for authentication.
        entity_secret (str): The entity secret for signing transactions.
    """

    def __init__(self):
        """Initializes the rescuer with Circle SDK components."""
        self.logger = logging.getLogger("CircleRescuer")
        
        self.api_key = os.getenv("CIRCLE_API_KEY")
        self.entity_secret = os.getenv("CIRCLE_ENTITY_SECRET")
        self.client = None
        self.transactions_api = None
        self.signing_api = None
        self.wallets_api = None
        
        if SDK_AVAILABLE and self.api_key and self.entity_secret:
            try:
                self.client = utils.init_developer_controlled_wallets_client(
                    api_key=self.api_key,
                    entity_secret=self.entity_secret
                )
                self.transactions_api = developer_controlled_wallets.TransactionsApi(self.client)
                self.signing_api = developer_controlled_wallets.SigningApi(self.client)
                self.wallets_api = developer_controlled_wallets.WalletsApi(self.client)
                self.logger.info("Circle Developer-Controlled Wallets SDK initialized.")
            except Exception as e:
                self.logger.error(f"Failed to initialize Circle SDK: {e}")
        else:
            if not SDK_AVAILABLE:
                self.logger.warning("Circle DCW SDK not found. Rescuer in mock mode.")
            elif not self.api_key:
                self.logger.warning("CIRCLE_API_KEY not set. Rescuer in mock mode.")
            elif not self.entity_secret:
                self.logger.warning("ENTITY_SECRET not set. Rescuer in mock mode.")

    def _address_to_bytes32(self, address: str) -> str:
        """Pads an Ethereum address to 32 bytes for EIP-712 structures."""
        addr = address[2:].lower()
        return "0x" + addr.zfill(64)

    def _build_burn_intent_typed_data(self, spec: Dict[str, Any], max_block: int, max_fee: int) -> Dict[str, Any]:
        """Constructs the EIP-712 typed data for a Circle Gateway burn intent."""
        # Convert addresses to bytes32 in spec
        formatted_spec = spec.copy()
        address_fields = [
            "sourceContract", "destinationContract", "sourceToken", 
            "destinationToken", "sourceDepositor", "destinationRecipient", 
            "sourceSigner", "destinationCaller"
        ]
        for field in address_fields:
            formatted_spec[field] = self._address_to_bytes32(spec[field])

        return {
            "types": {
                "EIP712Domain": [
                    {"name": "name", "type": "string"},
                    {"name": "version", "type": "string"}
                ],
                "TransferSpec": [
                    {"name": "version", "type": "uint32"},
                    {"name": "sourceDomain", "type": "uint32"},
                    {"name": "destinationDomain", "type": "uint32"},
                    {"name": "sourceContract", "type": "bytes32"},
                    {"name": "destinationContract", "type": "bytes32"},
                    {"name": "sourceToken", "type": "bytes32"},
                    {"name": "destinationToken", "type": "bytes32"},
                    {"name": "sourceDepositor", "type": "bytes32"},
                    {"name": "destinationRecipient", "type": "bytes32"},
                    {"name": "sourceSigner", "type": "bytes32"},
                    {"name": "destinationCaller", "type": "bytes32"},
                    {"name": "value", "type": "uint256"},
                    {"name": "salt", "type": "bytes32"},
                    {"name": "hookData", "type": "bytes"}
                ],
                "BurnIntent": [
                    {"name": "maxBlockHeight", "type": "uint256"},
                    {"name": "maxFee", "type": "uint256"},
                    {"name": "spec", "type": "TransferSpec"}
                ]
            },
            "domain": {
                "name": "GatewayWallet",
                "version": "1"
            },
            "primaryType": "BurnIntent",
            "message": {
                "maxBlockHeight": str(max_block),
                "maxFee": str(max_fee),
                "spec": {
                    **formatted_spec,
                    "value": str(spec["value"])
                }
            }
        }

    async def get_wallet_address(self, wallet_id: str) -> str:
        """Fetches the on-chain address for a Circle Wallet ID."""
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None,
            lambda: self.wallets_api.get_wallet(id=wallet_id)
        )
        return response.data.wallet.address

    async def rescue(self, amount: float, destination_address: str, reason_hash: str) -> str:
        """Executes a high-speed USDC rescue using Circle Gateway.

        This performs a cross-chain transfer from a source chain (unified balance)
        to the destination chain instantly (<500ms).

        Args:
            amount: The amount of USDC to transfer.
            destination_address: The destination address to send the USDC to.
            reason_hash: The cryptographic hash of the reasoning trace (for auditing).

        Returns:
            str: The transaction ID/hash if successful.
        """
        # Always use mock in mock mode or if SDK/Key/Secret missing
        if not self.signing_api or os.getenv("LIVE_MODE", "false").lower() != "true":
            self.logger.info(f"MOCK GATEWAY RESCUE: Moving {amount} USDC to {destination_address} (Audit Hash: {reason_hash})")
            
            # Realistic mock latency for Gateway transfer
            import random
            latency = random.uniform(0.1, 0.3) # Faster than standard DCW
            await asyncio.sleep(latency)
            
            return f"0xGATEWAY_RESCUE_{secrets.token_hex(8)}"

        try:
            self.logger.info(f"Initiating Circle Gateway rescue for {amount} USDC to {destination_address}...")
            
            wallet_id = os.getenv("CIRCLE_WALLET_ID")
            source_chain = os.getenv("CIRCLE_SOURCE_CHAIN", "POLY-AMOY")
            dest_chain = os.getenv("CIRCLE_DEST_CHAIN", "ARC-TESTNET")
            
            if not wallet_id:
                raise ValueError("CIRCLE_WALLET_ID not configured")

            wallet_address = await self.get_wallet_address(wallet_id)
            
            # 1. Prepare Burn Intent
            amount_atomic = int(amount * 1_000_000)
            max_fee = int(amount_atomic * 0.05) # Allow 5% max fee
            
            spec = {
                "version": 1,
                "sourceDomain": DOMAIN_IDS.get(source_chain, 7),
                "destinationDomain": DOMAIN_IDS.get(dest_chain, 26),
                "sourceContract": GATEWAY_WALLET_ADDRESS,
                "destinationContract": GATEWAY_MINTER_ADDRESS,
                "sourceToken": USDC_ADDRESSES.get(source_chain),
                "destinationToken": USDC_ADDRESSES.get(dest_chain),
                "sourceDepositor": wallet_address,
                "destinationRecipient": destination_address,
                "sourceSigner": wallet_address,
                "destinationCaller": "0x0000000000000000000000000000000000000000",
                "value": amount_atomic,
                "salt": f"0x{secrets.token_hex(32)}",
                "hookData": "0x"
            }
            
            typed_data = self._build_burn_intent_typed_data(spec, (2**256 - 1), max_fee)
            
            # 2. Sign Typed Data (EIP-712)
            self.logger.debug("Signing burn intent...")
            loop = asyncio.get_event_loop()
            sign_response = await loop.run_in_executor(
                None,
                lambda: self.signing_api.sign_typed_data(
                    developer_controlled_wallets.SignTypedDataRequest(
                        wallet_id=wallet_id,
                        data=json.dumps(typed_data)
                    )
                )
            )
            signature = sign_response.data.signature

            # 3. Submit to Gateway API
            self.logger.info("Submitting burn intent to Circle Gateway API...")
            payload = [
                {
                    "burnIntent": typed_data["message"],
                    "signature": signature
                }
            ]
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{GATEWAY_API_URL}/transfer",
                    json=payload,
                    timeout=30.0
                )
                
                if response.status_code != 200:
                    raise Exception(f"Gateway API Error: {response.text}")
                
                transfer_data = response.json()
                if isinstance(transfer_data, list):
                    transfer_data = transfer_data[0]
                
                transfer_id = transfer_data["transferId"]
                attestation = transfer_data.get("attestation")
                attestation_sig = transfer_data.get("signature")

                # 4. Poll for attestation if not immediate
                if not attestation:
                    self.logger.info(f"Polling for attestation for transfer {transfer_id}...")
                    for _ in range(10): # Max 10 attempts
                        await asyncio.sleep(1.0)
                        poll_resp = await client.get(f"{GATEWAY_API_URL}/transfers/{transfer_id}")
                        poll_data = poll_resp.json()
                        if poll_data.get("attestation"):
                            attestation = poll_data["attestation"]
                            attestation_sig = poll_data["signature"]
                            break
                
                if not attestation:
                    raise Exception("Timed out waiting for Gateway attestation")

            # 5. Execute Mint on Destination (Arc)
            self.logger.info(f"Executing cross-chain mint on {dest_chain}...")
            mint_resp = await loop.run_in_executor(
                None,
                lambda: self.transactions_api.create_developer_transaction_contract_execution(
                    developer_controlled_wallets.CreateDeveloperTransactionContractExecutionRequest(
                        wallet_address=wallet_address,
                        blockchain=dest_chain,
                        contract_address=GATEWAY_MINTER_ADDRESS,
                        abi_function_signature="gatewayMint(bytes,bytes)",
                        abi_parameters=[attestation, attestation_sig],
                        fee={"type": "level", "config": {"feeLevel": "HIGH"}},
                        idempotency_key=str(uuid.uuid4())
                    )
                )
            )
            
            challenge_id = mint_resp.data.id
            self.logger.info(f"Gateway rescue complete. Mint challenge: {challenge_id}")
            return challenge_id

        except Exception as e:
            self.logger.error(f"Circle Gateway Rescuer failed: {type(e).__name__}: {str(e)}")
            return f"0xFAILED_GATEWAY_TX_{type(e).__name__}"
