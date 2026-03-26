import os

with open("rewrite_browse.py", "r", encoding="utf-8") as f:
    text = f.read()

# I know rewrite_browse.py looks like:
# import sys
#
# content = \"\"\"...\"\"\"
#
# with open(...)

# Let's just write the actual string payload to the target.
imports_part = text.split("content = \"\"\"")[1]
actual_content = imports_part.split("\"\"\"\n\nwith open")[0]

with open("frontend/src/app/(public)/browse/page.tsx", "w", encoding="utf-8") as target:
    target.write(actual_content)
