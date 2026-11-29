import os
import json
import logging
import asyncio
from web3 import AsyncWeb3, AsyncHTTPProvider
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("ERC8004Registration")

load_dotenv()

# ERC-8004 Identity Registry Address on Arc Testnet
IDENTITY_REGISTRY_ADDR = "0x8004A818BFB912233c491871b3d84c89A494BD9e"

# Minimal ABI for IdentityRegistry (ERC-721 + ERC-8004 fields)
IDENTITY_REGISTRY_ABI = [
    {
        "inputs": [
            {"internalType": "string", "name": "metadataURI", "type": "string"}
        ],
        "name": "register",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function",
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "name": "from", "type": "address"},
            {"indexed": True, "name": "to", "type": "address"},
            {"indexed": True, "name": "tokenId", "type": "uint256"},
        ],
        "name": "Transfer",
        "type": "event",
    }
]

async def register_agent():
    # Use the fresh RPC URL from arc-canteen
    rpc_url = os.getenv("RPC", "https://rpc.testnet.arc-node.thecanteenapp.com/v1/swrm_31343e72a70bce6016fafe6a36cfbe7b3e4ef855352f4200e60d79bbb5a29132")
    private_key = os.getenv("AGENT_PRIVATE_KEY")
    
    # Example Metadata URI (In production, this should be an IPFS hash pointing to the Agent Card)
    # We use a default one provided in the Arc tutorials for the hackathon demo
    metadata_uri = "ipfs://bafkreibdi6623n3xpf7ymk62ckb4bo75o3qemwkpfvp5i25j66itxvsoei"

    if not private_key:
        logger.error("AGENT_PRIVATE_KEY not found in .env.")
        return

    w3 = AsyncWeb3(AsyncHTTPProvider(rpc_url))
    account = w3.eth.account.from_key(private_key)
    
    logger.info(f"Initializing registration for Agent Owner: {account.address}")
    
    contract = w3.eth.contract(
        address=w3.to_checksum_address(IDENTITY_REGISTRY_ADDR),
        abi=IDENTITY_REGISTRY_ABI
    )

    try:
        # 1. Build Transaction
        nonce = await w3.eth.get_transaction_count(account.address)
        
        logger.info("Building register transaction...")
        tx = await contract.functions.register(
            metadata_uri
        ).build_transaction({
            "chainId": 5042002,
            "gas": 300000,
            "gasPrice": w3.to_wei("0.01", "mwei"),
            "nonce": nonce,
        })

        # 2. Sign and Send
        logger.info("Signing transaction...")
        signed_tx = w3.eth.account.sign_transaction(tx, private_key)
        
        logger.info("Sending transaction to Arc Testnet...")
        tx_hash = await w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        
        logger.info(f"Transaction sent! Hash: {tx_hash.hex()}")
        logger.info("Waiting for confirmation (Arc finality < 1s)...")
        
        receipt = await w3.eth.wait_for_transaction_receipt(tx_hash)
        
        if receipt.status == 1:
            logger.info("✅ SUCCESS: AGORA Sentinel registered as an official AI Agent on Arc!")
            
            # Extract TokenID from logs
            logs = contract.events.Transfer().process_receipt(receipt)
            token_id = "UNKNOWN"
            if logs:
                token_id = logs[0]['args']['tokenId']
            
            print(f"\n--- REGISTRATION COMPLETE ---")
            print(f"AGENT_IDENTITY_TOKEN_TX={tx_hash.hex()}")
            print(f"AGENT_TOKEN_ID={token_id}")
            print(f"CONTRACT_ADDRESS={IDENTITY_REGISTRY_ADDR}")
            print(f"METADATA_URI={metadata_uri}")
        else:
            logger.error("❌ FAILURE: Transaction reverted on-chain.")

    except Exception as e:
        logger.error(f"Failed to register agent: {e}")

if __name__ == "__main__":
    asyncio.run(register_agent())
