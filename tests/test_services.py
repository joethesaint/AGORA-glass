import pytest
import asyncio
from unittest.mock import MagicMock, patch
from src.services.arc_pinner import ArcPinner
from src.services.circle_rescuer import CircleRescuer
from src.services.job_service import JobService

@pytest.mark.asyncio
async def test_arc_pinner_simulated():
    # Test with no private key (simulated mode)
    with patch('os.getenv', return_value=None):
        pinner = ArcPinner()
        tx_hash = await pinner.pin("0xabc123")
        assert tx_hash == "0xSIMULATED_ARC_TX"

@pytest.mark.asyncio
async def test_arc_pinner_missing_registry():
    # Test with private key but default/zero registry address
    with patch('os.getenv') as mock_env:
        mock_env.side_effect = lambda k, d=None: "0xkey" if k == "AGENT_PRIVATE_KEY" else (d if d is not None else None)
        pinner = ArcPinner()
        pinner.registry_address = "0x0000000000000000000000000000000000000000"
        tx_hash = await pinner.pin("0xabc123")
        assert tx_hash == "0xMISSING_REGISTRY_ADDR"

@pytest.mark.asyncio
async def test_circle_rescuer_mock_mode():
    # Test with no API keys (mock mode)
    with patch('os.getenv', return_value=None):
        rescuer = CircleRescuer()
        tx_id = await rescuer.rescue(100.0, "0xrecipient", "0xhash1")
        assert tx_id.startswith("0xGATEWAY_RESCUE_")

@pytest.mark.asyncio
async def test_job_service_mock_mode():
    # Test with mock mode (LIVE_MODE=false)
    with patch('os.getenv', return_value="false"):
        service = JobService()
        status = await service.create_and_settle_rescue_job(100.0, "0xhash1")
        assert status == "job_sim_8183_success"
