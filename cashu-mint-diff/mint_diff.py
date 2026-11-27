"""Cashu mint release check for two local public endpoint snapshots."""

import argparse
import json
import re
import sys
from pathlib import Path


def as_object(value, label):
    if not isinstance(value, dict):
        raise ValueError(f"{label} must be a JSON object")
    return value


def as_list(value, label):
    if not isinstance(value, list):
        raise ValueError(f"{label} must be a JSON array")
    return value


def as_bool(value, label):
    if not isinstance(value, bool):
        raise ValueError(f"{label} must be true or false")
    return value


def optional_amount(value, label):
    if value is not None and (type(value) is not int or value < 0):
        raise ValueError(f"{label} must be a nonnegative integer or null")
    return value


def name_part(value, label):
    if not isinstance(value, str) or not value or "/" in value:
        raise ValueError(f"{label} must be a nonempty string without '/'")
    return value


def unique_json_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON property {key!r}")
        result[key] = value
    return result


def load_snapshot(path):
    data = json.loads(path.read_text(encoding="utf-8"),
                      object_pairs_hook=unique_json_object)
    return as_object(data, "snapshot")


def project_routes(nuts, number, group, result):
    # 保留全局开关，即使和它一起返回的路由列表为空。
    if number not in nuts:
        return
    config = as_object(nuts[number], f"nuts/{number}")
    result[f"{group}/disabled"] = as_bool(config.get("disabled"), f"{group}/disabled")
    methods = as_list(config.get("methods"), f"{group}/methods")
    for method in methods:
        entry = as_object(method, f"{group}/methods entry")
        unit = name_part(entry.get("unit"), "unit")
        method_name = name_part(entry.get("method"), "method")
        key = f"{group}/{unit}/{method_name}"
        if key in result:
            raise ValueError(f"duplicate payment route {key}")
        lower = optional_amount(entry.get("min_amount"), f"{key}/min_amount")
        upper = optional_amount(entry.get("max_amount"), f"{key}/max_amount")
        if lower is not None and upper is not None and lower > upper:
            raise ValueError(f"{key}/min_amount exceeds max_amount")
        result[key] = {"min_amount": lower, "max_amount": upper}


def project_snapshot(data):
    # 只比较公开能力和钱包会用到的字段，忽略服务器时间与展示文字。
    info = as_object(data.get("info"), "info")
    nuts = as_object(info.get("nuts"), "info/nuts")
    result = {}
    project_routes(nuts, "4", "mint", result)
    project_routes(nuts, "5", "melt", result)

    keyset_response = as_object(data.get("keysets"), "keysets")
    keysets = as_list(keyset_response.get("keysets"), "keysets/keysets")
    for keyset in keysets:
        row = as_object(keyset, "keysets entry")
        key_id = row.get("id")
        if not isinstance(key_id, str) or not re.fullmatch(r"[0-9a-fA-F]+", key_id):
            raise ValueError("keyset id must be a hex string")
        key = f"keysets/{key_id.lower()}"
        if key in result:
            raise ValueError(f"duplicate keyset {key_id}")
        fee = optional_amount(row.get("input_fee_ppk"), f"{key}/input_fee_ppk")
        result[key] = {
            "unit": name_part(row.get("unit"), f"{key}/unit"),
            "active": as_bool(row.get("active"), f"{key}/active"),
            # NUT-02 视缺失或 null 的费用为 0。
            "input_fee_ppk": fee or 0,
            "final_expiry": optional_amount(row.get("final_expiry"), f"{key}/final_expiry"),
        }
    return result


def report_changes(before, after):
    # 新增或移除保留整行，既有路由和密钥集逐字段报告修改。
    changes = []
    for key in sorted(before.keys() | after.keys()):
        old, new = before.get(key), after.get(key)
        if isinstance(old, dict) and isinstance(new, dict):
            changes.extend(
                {"path": f"{key}/{field}", "before": old[field], "after": new[field]}
                for field in sorted(old)
                if old[field] != new[field]
            )
        elif old != new:
            changes.append({"path": key, "before": old, "after": new})
    return changes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    args = parser.parse_args()
    snapshots = []
    for path in (args.before, args.after):
        try:
            snapshots.append(project_snapshot(load_snapshot(path)))
        except (OSError, ValueError) as error:
            print(f"{path}: {error}", file=sys.stderr)
            return 2
    changes = report_changes(*snapshots)
    print(json.dumps({"changes": changes}, indent=2))
    return int(bool(changes))


if __name__ == "__main__":
    raise SystemExit(main())
