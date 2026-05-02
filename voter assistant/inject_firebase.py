import os
import glob

# Search for all HTML files in templates directory
html_files = glob.glob('templates/*.html')

firebase_scripts = """    <!-- Firebase SDKs -->
    <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script>
"""

for file_path in html_files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if '<script src="/static/js/main.js"></script>' in content and 'firebase-app-compat.js' not in content:
        # Inject before main.js
        content = content.replace(
            '<script src="/static/js/main.js"></script>',
            firebase_scripts + '    <script src="/static/js/main.js"></script>'
        )
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Injected Firebase SDKs into {file_path}")
    else:
        print(f"Skipped {file_path} (already has it or doesn't have main.js)")
