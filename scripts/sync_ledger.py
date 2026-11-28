import json
import shutil

# Read the JSON ledger
with open(r'D:\fde-site\content\evidence\evidence-ledger.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Current synthesis files: 01-08, 10, 11, 12 -> IDs s01-s11
# Filter out claims for non-existent synthesis IDs (s12, s13)
valid_themes = {f's{i:02d}' for i in range(1, 12)}  # s01-s11
original_count = len(data['claims'])
data['claims'] = [c for c in data['claims'] if c['theme'] in valid_themes]
filtered_count = len(data['claims'])
print(f"Filtered claims: {original_count} -> {filtered_count} (removed {original_count - filtered_count})")

# Update the updated date
data['updated'] = '2026-09-03'

# Write to YAML (JSON is valid YAML)
yaml_path = r'D:\fde-site\content\evidence\evidence-ledger.yaml'
with open(yaml_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')

print(f"Wrote {yaml_path}")
print(f"Themes in output: {sorted(set(c['theme'] for c in data['claims']))}")
