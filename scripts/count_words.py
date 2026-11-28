import os

files = [
    r'D:\fde-site\content\synthesis\10-AI工程化工具链.md',
    r'D:\fde-site\content\synthesis\11-中国落地合规手册.md',
    r'D:\fde-site\content\synthesis\12-单位经济学模型.md',
]

for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        content = fh.read()
    # Count Chinese characters + other non-whitespace characters
    total_chars = len(content)
    # Count Chinese characters specifically
    chinese_chars = sum(1 for c in content if '\u4e00' <= c <= '\u9fff')
    # Count non-whitespace characters (approximate word count for Chinese)
    non_ws = sum(1 for c in content if not c.isspace())
    size = os.path.getsize(f)
    name = os.path.basename(f)
    print(f"{name}")
    print(f"  文件大小: {size} bytes")
    print(f"  总字符数: {total_chars}")
    print(f"  中文字符数: {chinese_chars}")
    print(f"  非空白字符数: {non_ws}")
    print()
