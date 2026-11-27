import copy
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

CLI = Path(__file__).with_name("mint_diff.py")


class MintDiffTest(unittest.TestCase):
    def setUp(self):
        # 合成示例只含 mint 公共字段，避开真实凭据与资金。
        self.old = {
            "info": {"time": 1, "nuts": {
                "4": {"disabled": False, "methods": [
                    {"method": "bolt11", "unit": "sat", "max_amount": 10_000}]},
                "5": {"disabled": False, "methods": [
                    {"method": "bolt11", "unit": "sat", "min_amount": 10}]},
            }},
            "keysets": {"keysets": [
                {"id": "0000000000000001", "unit": "sat", "active": True},
                {"id": "0000000000000002", "unit": "sat", "active": False},
            ]},
        }
        self.new = copy.deepcopy(self.old)

    def run_diff(self):
        with tempfile.TemporaryDirectory() as path:
            before = Path(path, "before.json")
            after = Path(path, "after.json")
            before.write_text(json.dumps(self.old), encoding="utf-8")
            after.write_text(json.dumps(self.new), encoding="utf-8")
            return subprocess.run([sys.executable, str(CLI), str(before), str(after)],
                                  capture_output=True, text=True, check=False)

    def test_ignores_server_time_order_and_equivalent_zero_fee(self):
        self.new["info"]["time"] = 2
        self.new["keysets"]["keysets"].reverse()
        self.new["keysets"]["keysets"][0]["input_fee_ppk"] = None
        self.new["keysets"]["keysets"][1]["input_fee_ppk"] = 0
        result = self.run_diff()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout), {"changes": []})

    def test_reports_limit_fee_and_keyset_rotation(self):
        self.new["info"]["nuts"]["4"]["methods"][0]["max_amount"] = 5_000
        self.new["info"]["nuts"]["5"]["disabled"] = True
        self.new["keysets"]["keysets"][0].update(active=False, input_fee_ppk=100)
        self.new["keysets"]["keysets"].append(
            {"id": "0000000000000003", "unit": "sat", "active": True})
        result = self.run_diff()
        self.assertEqual(result.returncode, 1, result.stderr)
        changes = {change["path"]: (change["before"], change["after"])
                   for change in json.loads(result.stdout)["changes"]}
        self.assertEqual(changes["mint/sat/bolt11/max_amount"], (10_000, 5_000))
        self.assertEqual(changes["melt/disabled"], (False, True))
        self.assertEqual(changes["keysets/0000000000000001/active"], (True, False))
        self.assertEqual(changes["keysets/0000000000000001/input_fee_ppk"], (0, 100))
        self.assertEqual(changes["keysets/0000000000000003"][1]["active"], True)
        self.assertEqual(len(changes), 5)

    def test_invalid_amount_never_passes_as_a_change(self):
        self.new["info"]["nuts"]["4"]["methods"][0]["max_amount"] = True
        result = self.run_diff()
        self.assertEqual(result.returncode, 2)
        self.assertIn("max_amount", result.stderr)
        self.assertEqual(result.stdout, "")

    def test_duplicate_keyset_is_rejected(self):
        self.new["keysets"]["keysets"].append(self.new["keysets"]["keysets"][0])
        result = self.run_diff()
        self.assertEqual(result.returncode, 2)
        self.assertIn("duplicate keyset", result.stderr)


if __name__ == "__main__":
    unittest.main()
