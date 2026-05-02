import time
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.options import Options

options = Options()
options.add_argument('--headless')
options.set_capability('goog:loggingPrefs', {'browser': 'ALL'})

driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)
driver.get('http://127.0.0.1:5000/history')
time.sleep(3)

print("Browser Console Logs:")
for entry in driver.get_log('browser'):
    print(entry)

driver.quit()
