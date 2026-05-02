import json
import requests
import sys
import os

# Add the current directory to sys.path so we can import app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from app import DATA
except ImportError as e:
    print(f"Error importing app.DATA: {e}")
    sys.exit(1)

url = 'https://electiondatabase-3dd17-default-rtdb.firebaseio.com/data.json'

print(f"Attempting to seed Firebase Realtime Database at {url}...")
try:
    response = requests.put(url, json=DATA)
    if response.status_code == 200:
        print("Successfully seeded Firebase Database with application data!")
    else:
        print(f"Failed to seed database. Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        print("Hint: If you see 'Permission denied', you need to change your database rules to '.read': true and '.write': true")
except Exception as e:
    print(f"An error occurred: {e}")
