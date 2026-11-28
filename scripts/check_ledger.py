import json

with open(r'D:\fde-site\content\evidence\evidence-ledger.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for c in data['claims']:
    if c['theme'] in ('s09', 's10', 's11', 's12', 's13'):
        text = c['text'][:100]
        print(f"{c['id']} | theme={c['theme']} | {text}")
        print(f"  claimType={c['claimType']}, status={c['status']}, confidence={c['confidence']}")
        print(f"  evidence count={len(c.get('evidence', []))}")
        print()
